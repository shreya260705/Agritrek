<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Admin;
use App\Models\Land;
use App\Models\SchemeApplication;
use App\Models\Notification;
use App\Models\FraudAlert;
use App\Models\ClusterReport;
use App\Models\DroneAnalysis;
use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class SuperAdminPortalController extends Controller
{
    public function dashboardStats(Request $request)
    {
        $stats = Cache::remember('superadmin_dashboard_stats', 300, function () {
            $totalFarmers = User::where('role', 'farmer')->count();
            $totalAdmins = Admin::count();
            $activeAdmins = Admin::where('status', 'active')->count();
            $totalLands = Land::count();
            $totalSchemes = SchemeApplication::count();
            
            // Generate Dynamic Productivity Trends (Last 7 Months)
            $productivityTrends = [];
            
            $startDate = Carbon::now()->subMonths(6)->startOfMonth();
            $endDate = Carbon::now()->endOfMonth();
            
            // Fetch all DroneAnalysis records for the last 7 months in a single query
            $allAnalyses = DroneAnalysis::whereBetween('created_at', [$startDate, $endDate])->get();
            
            for ($i = 6; $i >= 0; $i--) {
                $month = Carbon::now()->subMonths($i);
                $monthStart = $month->copy()->startOfMonth();
                $monthEnd = $month->copy()->endOfMonth();
                
                // Filter the pre-fetched collection for this month
                $analysesThisMonth = $allAnalyses->filter(function($analysis) use ($monthStart, $monthEnd) {
                    return $analysis->created_at >= $monthStart && $analysis->created_at <= $monthEnd;
                });
                
                $high = $analysesThisMonth->where('productivity_score', '>=', 80)->count();
                $medium = $analysesThisMonth->where('productivity_score', '>=', 50)->where('productivity_score', '<', 80)->count();
                $low = $analysesThisMonth->where('productivity_score', '<', 50)->count();
                
                $productivityTrends[] = [
                    'name' => $month->format('M'),
                    'high' => $high,
                    'medium' => $medium,
                    'low' => $low,
                ];
            }

            return [
                'stats' => [
                    'totalFarmers' => $totalFarmers,
                    'totalAdmins' => $totalAdmins,
                    'activeAdmins' => $activeAdmins,
                    'totalLands' => $totalLands,
                    'totalSchemes' => $totalSchemes,
                    'pendingVerifications' => Land::where('status', 'pending')->count(),
                    'aiClusterReports' => ClusterReport::count(),
                    'droneAnalysisCount' => DroneAnalysis::count(),
                ],
                'fraudAlerts' => FraudAlert::latest()->take(5)->get(),
                'productivityTrends' => $productivityTrends,
            ];
        });

        return response()->json($stats);
    }



    public function getFarmers(Request $request)
    {
        // Get all farmers, paginated
        $farmers = User::where('role', 'farmer')->with(['profile', 'lands'])->latest()->paginate(20);
        return response()->json($farmers);
    }

    public function updateFarmerStatus(Request $request, $id)
    {
        $request->validate(['status' => 'required|in:active,verified,pending,rejected']);
        $farmer = User::where('role', 'farmer')->findOrFail($id);
        
        $farmer->update(['status' => $request->status]);
        
        \App\Models\ActivityLog::create([
            'user_id' => $request->user()->id ?? 'system',
            'user_type' => 'Admin',
            'action' => "Changed farmer {$farmer->name} status to {$request->status}",
            'module' => 'Farmer Verification'
        ]);

        return response()->json(['message' => 'Farmer status updated successfully', 'farmer' => $farmer]);
    }

    public function updateLandStatus(Request $request, $id)
    {
        $request->validate(['status' => 'required|in:active,verified,pending,rejected']);
        $land = Land::findOrFail($id);
        
        $land->update(['status' => $request->status]);

        \App\Models\ActivityLog::create([
            'user_id' => $request->user()->id ?? 'system',
            'user_type' => 'Admin',
            'action' => "Changed land {$land->title} status to {$request->status}",
            'module' => 'Farmer Verification'
        ]);

        return response()->json(['message' => 'Land status updated successfully', 'land' => $land]);
    }

    public function getActivityLogs(Request $request)
    {
        $logs = \App\Models\ActivityLog::latest()->take(50)->get();
        
        // Fix N+1: Gather all unique user IDs
        $adminIds = $logs->where('user_type', 'Admin')->pluck('user_id')->filter()->unique()->values();
        $farmerIds = $logs->where('user_type', 'Farmer')->pluck('user_id')->filter()->unique()->values();
        
        // Sometimes user_id is stored as email for seeded data where user_type is not perfectly matched
        $otherIds = $logs->whereNotIn('user_type', ['Admin', 'Farmer'])->pluck('user_id')->filter()->unique()->values();

        // Fetch them in batch
        $admins = $adminIds->isNotEmpty() ? Admin::whereIn('_id', $adminIds)->get()->keyBy('_id') : collect();
        $farmers = $farmerIds->isNotEmpty() ? User::whereIn('_id', $farmerIds)->get()->keyBy('_id') : collect();
        $emailUsers = $otherIds->isNotEmpty() ? User::whereIn('email', $otherIds)->get()->keyBy('email') : collect();

        // Enhance logs with pre-fetched user details
        $enhancedLogs = $logs->map(function($log) use ($admins, $farmers, $emailUsers) {
            $userName = 'System';
            if ($log->user_type === 'Admin') {
                $admin = $admins->get($log->user_id);
                $userName = $admin ? $admin->name : 'Unknown Admin';
            } elseif ($log->user_type === 'Farmer') {
                $user = $farmers->get($log->user_id);
                $userName = $user ? $user->name : 'Unknown Farmer';
            } else {
                // If user_id is an email string (e.g. from super admin seeding)
                $user = $emailUsers->get($log->user_id);
                if ($user) $userName = $user->name;
            }
            
            return [
                'id' => $log->_id,
                'user' => $userName,
                'action' => $log->action,
                'module' => $log->module,
                'time' => $log->created_at ? $log->created_at->diffForHumans() : 'Just now',
            ];
        });

        return response()->json($enhancedLogs);
    }


    public function droneData(Request $request)
    {
        // Get recent drone analyses
        $analyses = DroneAnalysis::with('land')->latest()->take(20)->get();
        
        $seconds = (int)date('s');
        
        $drones = $analyses->map(function($analysis, $index) use ($seconds) {
            // Simulated drone metrics based on analysis data
            $statuses = ['In Flight', 'Scanning', 'Returning'];
            $status = $statuses[$index % 3];
            $tasks = ['Cluster Mapping', 'Yield Analysis', 'Soil Inspection', 'Irrigation Check'];
            $task = $tasks[$index % 4];
            
            // Generate some dynamic fluctuations based on current seconds
            $alt_base = 200 + ($index * 15);
            $alt_fluct = sin($seconds + $index) * 15;
            $altitude = round($alt_base + $alt_fluct) . 'ft';
            
            $speed_base = 30 + ($index * 2);
            $speed_fluct = cos($seconds + $index) * 5;
            $speed = round(abs($speed_base + $speed_fluct)) . 'km/h';
            
            $battery = max(10, 100 - (($index * 15 + $seconds) % 100));

            return [
                'id' => 'DRN-' . strtoupper(substr($analysis->_id, -5)),
                'status' => $status,
                'battery' => $battery,
                'signal' => $index % 3 === 0 ? 'Strong' : ($index % 3 === 1 ? 'Moderate' : 'Weak'),
                'task' => $task,
                'altitude' => $altitude,
                'speed' => $speed,
                'land_title' => $analysis->land ? $analysis->land->title : 'Unknown Plot',
                'productivity_score' => $analysis->productivity_score
            ];
        });

        if ($drones->isEmpty()) {
            // Fallback for UI if no data
            $alt = round(150 + sin($seconds) * 10) . 'ft';
            $spd = round(20 + cos($seconds) * 5) . 'km/h';
            $drones = [
                ['id' => 'DRN-IDLE1', 'status' => 'Standby', 'battery' => 100 - ($seconds % 10), 'signal' => 'Strong', 'task' => 'Awaiting deployment', 'altitude' => $alt, 'speed' => $spd],
                ['id' => 'DRN-SCN2', 'status' => 'Scanning', 'battery' => 85 - ($seconds % 5), 'signal' => 'Strong', 'task' => 'Yield Analysis', 'altitude' => round(250 + cos($seconds)*15).'ft', 'speed' => round(40 + sin($seconds)*5).'km/h'],
                ['id' => 'DRN-RTN3', 'status' => 'Returning', 'battery' => 20 - ($seconds % 2), 'signal' => 'Weak', 'task' => 'Soil Inspection', 'altitude' => round(100 - sin($seconds)*5).'ft', 'speed' => round(55 + cos($seconds)*3).'km/h'],
            ];
        }

        return response()->json($drones);
    }

    public function analyticsLands(Request $request)
    {
        $lands = Land::select('_id', 'title', 'village', 'district')->get()->map(function($land) {
            $land->id = (string) $land->_id;
            return $land;
        });
        return response()->json($lands);
    }

    public function clusterAnalyticsData(Request $request)
    {
        $landId = $request->input('land_id');
        $land = null;
        $analysis = null;

        if ($landId && $landId !== 'undefined') {
            try {
                $objectId = new \MongoDB\BSON\ObjectId($landId);
                $land = Land::where('_id', $objectId)->first();
            } catch (\Exception $e) {
                $land = Land::find($landId);
            }
            if ($land) {
                $analysis = DroneAnalysis::where('land_id', $landId)->latest()->first();
            }
        }

        // Base/Fallback Data
        $analyses = DroneAnalysis::with('land')->latest()->take(50)->get();
        $avgProd = $analyses->avg('productivity_score') ?: 80;
        
        $radarData = [
            [ 'subject' => 'Soil Quality', 'A' => min(150, $avgProd + rand(10, 30)), 'B' => min(150, $avgProd + rand(5, 20)), 'fullMark' => 150 ],
            [ 'subject' => 'Irrigation', 'A' => min(150, $avgProd + rand(-10, 20)), 'B' => min(150, $avgProd + rand(10, 30)), 'fullMark' => 150 ],
            [ 'subject' => 'Crop Health', 'A' => min(150, $avgProd + rand(0, 40)), 'B' => min(150, $avgProd + rand(10, 30)), 'fullMark' => 150 ],
            [ 'subject' => 'Yield Pred.', 'A' => min(150, $avgProd + rand(5, 25)), 'B' => min(150, $avgProd + rand(0, 20)), 'fullMark' => 150 ],
            [ 'subject' => 'Risk Level', 'A' => rand(40, 100), 'B' => rand(50, 120), 'fullMark' => 150 ],
            [ 'subject' => 'Weather Impact', 'A' => rand(60, 100), 'B' => rand(70, 110), 'fullMark' => 150 ],
        ];

        $landsList = Land::latest()->take(6)->get();
        $composedData = [];
        $clusters = ['Cluster A', 'Cluster B', 'Cluster C', 'Cluster D', 'Cluster E', 'Cluster F'];
        
        foreach ($clusters as $i => $clusterName) {
            $l = $landsList->get($i);
            $baseYield = $l ? ($l->area_acres * 150) : rand(500, 1500);
            $composedData[] = [
                'name' => $l ? $l->title : $clusterName,
                'yield' => $baseYield + rand(-100, 200),
                'risk' => rand(600, 1200),
                'amt' => rand(800, 1800),
                'healthScore' => rand(300, 900),
            ];
        }

        $insights = [
            [ 'title' => 'High Yield Detected', 'desc' => $composedData[0]['name'] . ' shows high probability of exceeding target yield.', 'icon' => 'TrendingUp', 'color' => 'emerald' ],
            [ 'title' => 'Irrigation Deficit', 'desc' => $composedData[1]['name'] . ' requires immediate water resource reallocation.', 'icon' => 'AlertOctagon', 'color' => 'orange' ],
            [ 'title' => 'Pest Risk Elevated', 'desc' => 'AI trajectory predicts movement towards ' . $composedData[2]['name'] . '.', 'icon' => 'Target', 'color' => 'red' ],
        ];
        
        $comprehensiveReport = "Please select a specific land to generate a comprehensive AI report.";

        // If a specific land is selected, we want it fully dynamic
        if ($land) {
            $prod = $analysis ? $analysis->productivity_score : 75;
            
            // Default fallback if API fails
            $radarData = [
                [ 'subject' => 'Soil Quality', 'A' => min(150, $prod + rand(5, 15)), 'B' => 100, 'fullMark' => 150 ],
                [ 'subject' => 'Irrigation', 'A' => min(150, $prod + rand(-5, 10)), 'B' => 100, 'fullMark' => 150 ],
                [ 'subject' => 'Crop Health', 'A' => min(150, $prod + rand(0, 20)), 'B' => 100, 'fullMark' => 150 ],
                [ 'subject' => 'Yield Pred.', 'A' => min(150, $prod + rand(5, 20)), 'B' => 100, 'fullMark' => 150 ],
                [ 'subject' => 'Risk Level', 'A' => rand(30, 80), 'B' => 100, 'fullMark' => 150 ],
                [ 'subject' => 'Weather Impact', 'A' => rand(40, 90), 'B' => 100, 'fullMark' => 150 ],
            ];
            
            $composedData = [
                [ 'name' => $land->current_crop ?? 'Crop', 'yield' => $land->area_acres * 150, 'risk' => 800, 'healthScore' => 700 ]
            ];

            // Gemini API Call
            $apiKey = env('GEMINI_API_KEY');
            if ($apiKey) {
                $context = "Land Context: Name: {$land->title}, Area: {$land->area_acres} acres, Soil: {$land->soil_type}, Crop: {$land->current_crop}. ";
                if ($analysis) {
                    $context .= "Recent Drone Productivity Score: {$analysis->productivity_score}.";
                }
                
                $prompt = "You are an AI agricultural expert. Based on the following context, generate a complete AI Analytics report. You MUST return ONLY a raw JSON object with the following schema. Do NOT include markdown formatting like ```json or any other text outside the JSON object:
{
  \"comprehensive_report\": \"A detailed markdown string containing your comprehensive report addressing soil health, irrigation strategy, risk mitigation, and predicted yield.\",
  \"radarData\": [
     { \"subject\": \"Soil Quality\", \"A\": (number 0-150), \"B\": 100, \"fullMark\": 150 },
     { \"subject\": \"Irrigation\", \"A\": (number 0-150), \"B\": 100, \"fullMark\": 150 },
     { \"subject\": \"Crop Health\", \"A\": (number 0-150), \"B\": 100, \"fullMark\": 150 },
     { \"subject\": \"Yield Pred.\", \"A\": (number 0-150), \"B\": 100, \"fullMark\": 150 },
     { \"subject\": \"Risk Level\", \"A\": (number 0-150), \"B\": 100, \"fullMark\": 150 },
     { \"subject\": \"Weather Impact\", \"A\": (number 0-150), \"B\": 100, \"fullMark\": 150 }
  ],
  \"composedData\": [
     { \"name\": \"{$land->current_crop} (Predicted)\", \"yield\": (number), \"risk\": (number), \"healthScore\": (number) }
  ],
  \"insights\": [
     { \"title\": \"(Insight Title)\", \"desc\": \"(Short description)\", \"icon\": \"TrendingUp\", \"color\": \"emerald\" }
  ]
}
Make the values realistic based on the specific crop ({$land->current_crop}) and soil ({$land->soil_type}). Provide exactly 3 insights. Use 'TrendingUp', 'AlertOctagon', or 'Target' for icons. Use 'emerald', 'orange', 'red', or 'blue' for colors.
Context: $context";
                
                try {
                    $response = Http::withoutVerifying()
                        ->withHeaders(['Content-Type' => 'application/json'])
                        ->post('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=' . $apiKey, [
                            'contents' => [['role' => 'user', 'parts' => [['text' => $prompt]]]],
                            'generationConfig' => ['temperature' => 0.4, 'maxOutputTokens' => 4096]
                        ]);

                    if ($response->successful()) {
                        $result = $response->json();
                        $replyText = $result['candidates'][0]['content']['parts'][0]['text'] ?? "{}";
                        
                        // Clean markdown JSON ticks if AI included them
                        $replyText = str_replace(['```json', '```'], '', $replyText);
                        $replyText = trim($replyText);
                        
                        $aiData = json_decode($replyText, true);
                        if (json_last_error() === JSON_ERROR_NONE) {
                            if (isset($aiData['comprehensive_report'])) $comprehensiveReport = $aiData['comprehensive_report'];
                            if (isset($aiData['radarData']) && is_array($aiData['radarData'])) $radarData = $aiData['radarData'];
                            if (isset($aiData['composedData']) && is_array($aiData['composedData'])) $composedData = $aiData['composedData'];
                            if (isset($aiData['insights']) && is_array($aiData['insights'])) $insights = $aiData['insights'];
                        } else {
                            $comprehensiveReport = "Failed to parse AI intelligence matrix. Raw response: " . $replyText;
                        }
                    } else {
                        $comprehensiveReport = "Error connecting to AI intelligence matrix. " . $response->body();
                    }
                } catch (\Exception $e) {
                    $comprehensiveReport = "System failure generating AI report.";
                }
            } else {
                $comprehensiveReport = "GEMINI_API_KEY is not configured.";
            }
        }

        return response()->json([
            'radarData' => $radarData,
            'composedData' => $composedData,
            'insights' => $insights,
            'comprehensive_report' => $comprehensiveReport
        ]);
    }
}

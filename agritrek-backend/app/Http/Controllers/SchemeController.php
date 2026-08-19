<?php

namespace App\Http\Controllers;

use App\Models\Scheme;
use App\Models\SchemeApplication;
use App\Models\Land;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use App\Mail\SchemeApplicationMail;
use Barryvdh\DomPDF\Facade\Pdf;

class SchemeController extends Controller
{
    // Get all active schemes
    public function index()
    {
        $schemes = Scheme::where('status', 'active')->get();
        return response()->json([
            'success' => true,
            'data' => $schemes
        ]);
    }

    // Get specific scheme details
    public function show($id)
    {
        $scheme = Scheme::find($id);
        if (!$scheme) {
            return response()->json(['success' => false, 'message' => 'Scheme not found'], 404);
        }
        return response()->json(['success' => true, 'data' => $scheme]);
    }

    public function recommended(Request $request)
    {
        $user = $request->user();
        // Fetch ALL lands of the user, not just approved ones
        $lands = \App\Models\Land::where('user_id', $user->id)->get();
        $schemes = Scheme::where('status', 'active')->get();
        
        $recommended = [];

        // If no lands, return generic fallback
        if ($lands->isEmpty()) {
            foreach ($schemes as $scheme) {
                if (stripos($scheme->title, 'kisan') !== false) {
                    $recommended[] = [
                        'scheme' => $scheme,
                        'reasons' => ["General recommendation for all farmers. Please register a land to get personalized AI suggestions."]
                    ];
                }
            }
            return response()->json(['success' => true, 'data' => $recommended]);
        }

        try {
            $apiKey = env('GEMINI_API_KEY');
            
            if (!$apiKey) {
                throw new \Exception("Gemini API Key missing.");
            }

            // Prepare prompt payload
            $landData = $lands->map(function($land) {
                return [
                    'id' => $land->_id,
                    'title' => $land->title,
                    'area_acres' => $land->area_acres,
                    'current_crop' => $land->current_crop,
                    'soil_type' => $land->soil_type,
                    'water_availability' => $land->water_availability,
                    'status' => $land->status
                ];
            })->toArray();

            $schemeData = $schemes->map(function($scheme) {
                return [
                    'id' => $scheme->_id,
                    'title' => $scheme->title,
                    'description' => $scheme->description,
                    'eligibility' => $scheme->eligibility,
                    'benefits' => $scheme->benefits
                ];
            })->toArray();

            $prompt = "You are an expert Agricultural AI Assistant. Analyze the following farmer's lands and the available government schemes. Match the farmer to the most suitable schemes based on crop, area, soil, and water availability. 
            Lands: " . json_encode($landData) . "
            Schemes: " . json_encode($schemeData) . "
            Return ONLY a valid JSON array of objects representing the BEST 5 scheme matches. You MUST return EXACTLY 5 objects (unless there are fewer than 5 total schemes available, in which case return all of them). Rank them by suitability. Each object must have exactly two keys: 'scheme_id' (string, matching the provided scheme id) and 'reasons' (array of strings, explaining exactly why this scheme matches their specific land details). Do not include markdown formatting or any other text.";

            $response = Http::withOptions([
                'verify' => false,
            ])->withHeaders([
                'Content-Type' => 'application/json',
            ])->post('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=' . $apiKey, [
                'contents' => [
                    [
                        'parts' => [
                            ['text' => $prompt]
                        ]
                    ]
                ],
                'generationConfig' => [
                    'temperature' => 0.2,
                ]
            ]);

            if ($response->successful()) {
                $responseData = $response->json();
                $text = $responseData['candidates'][0]['content']['parts'][0]['text'] ?? '[]';
                
                // Clean markdown if present
                $text = str_replace(['```json', '```'], '', $text);
                $aiMatches = json_decode(trim($text), true);

                if (is_array($aiMatches)) {
                    foreach ($aiMatches as $match) {
                        if (isset($match['scheme_id']) && isset($match['reasons'])) {
                            $scheme = $schemes->firstWhere('_id', $match['scheme_id']);
                            if ($scheme) {
                                $reasons = $match['reasons'];
                                // Add prefix to indicate AI suggestion
                                $prefixedReasons = array_map(function($reason) {
                                    return "AI Match: " . $reason;
                                }, $reasons);

                                $recommended[] = [
                                    'scheme' => $scheme,
                                    'reasons' => $prefixedReasons
                                ];
                            }
                        }
                    }
                }
                
                // Ensure we return a maximum of 5 recommendations
                if (!empty($recommended)) {
                    $recommended = array_slice($recommended, 0, 5);
                }
            } else {
                \Log::error('Gemini API Error: ' . $response->body());
            }
        } catch (\Exception $e) {
            \Log::error("Gemini Scheme Recommendation Error: " . $e->getMessage());
        }

        // Fallback if AI fails or returns empty
        if (empty($recommended)) {
            foreach ($schemes as $scheme) {
                $isMatch = false;
                $reasons = [];
                foreach ($lands as $land) {
                    if (stripos($scheme->title, 'irrigation') !== false && strtolower($land->water_availability) === 'low') {
                        $isMatch = true;
                        $reasons[] = "Recommended because your land '{$land->title}' has low water availability.";
                    }
                    if (stripos($scheme->title, 'small') !== false && $land->area_acres < 5) {
                        $isMatch = true;
                        $reasons[] = "Recommended because your land '{$land->title}' area is less than 5 acres.";
                    }
                    if (stripos($scheme->title, $land->current_crop) !== false) {
                        $isMatch = true;
                        $reasons[] = "Matches your current crop: {$land->current_crop} in '{$land->title}'.";
                    }
                }
                if ($isMatch) {
                    $recommended[] = [
                        'scheme' => $scheme,
                        'reasons' => array_unique($reasons)
                    ];
                }
            }
            
            // If even the fallback found zero matches, return up to 3 generic ones so the section doesn't disappear unexpectedly
            if (empty($recommended) && $schemes->isNotEmpty()) {
                foreach ($schemes->take(3) as $genericScheme) {
                    $recommended[] = [
                        'scheme' => $genericScheme,
                        'reasons' => ["Generic recommendation based on agricultural trends."]
                    ];
                }
            }
        }

        return response()->json([
            'success' => true,
            'data' => $recommended
        ]);
    }

    // Apply for a scheme
    public function apply(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'scheme_id' => 'required|string',
            'land_id' => 'nullable|string',
            'documents' => 'nullable|array', // Array of file paths previously uploaded
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        // Check if already applied
        $existing = SchemeApplication::where('user_id', $request->user()->id)
            ->where('scheme_id', $request->scheme_id)
            ->first();

        if ($existing) {
            return response()->json(['success' => false, 'message' => 'You have already applied for this scheme.'], 400);
        }

        // Generate Reference Number
        $referenceNumber = 'APP-' . strtoupper(uniqid());

        $application = SchemeApplication::create([
            'reference_number' => $referenceNumber,
            'user_id' => $request->user()->id,
            'scheme_id' => $request->scheme_id,
            'land_id' => $request->land_id,
            'status' => 'submitted',
            'documents' => $request->documents ?? [],
            'timeline' => [
                [
                    'status' => 'submitted',
                    'message' => 'Application submitted successfully.',
                    'date' => now()->toIso8601String()
                ]
            ]
        ]);

        $scheme = Scheme::find($request->scheme_id);
        
        try {
            Mail::to($request->user()->email)->send(new SchemeApplicationMail(
                $request->user()->name, 
                $scheme->title ?? 'Scheme Application', 
                $referenceNumber
            ));
        } catch (\Exception $e) {
            \Log::error("Failed to send scheme application email: " . $e->getMessage());
        }

        \App\Models\ActivityLog::create([
            'user_id' => $request->user()->id,
            'user_type' => 'Farmer',
            'action' => "Applied for scheme: " . ($scheme->title ?? 'Unknown Scheme'),
            'module' => 'Scheme',
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent()
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Application submitted successfully. Reference Number: ' . $referenceNumber,
            'data' => $application
        ], 201);
    }

    // Get user's applications
    public function myApplications(Request $request)
    {
        $applications = SchemeApplication::with('scheme')->where('user_id', $request->user()->id)->get();
        return response()->json([
            'success' => true,
            'data' => $applications
        ]);
    }

    // Handle Document Upload
    public function uploadDocument(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'file' => 'required|file|mimes:pdf,jpg,jpeg,png|max:5120', // 5MB max
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $path = $file->store('documents', 'public'); // Requires running `php artisan storage:link` if using local disk
            
            return response()->json([
                'success' => true,
                'message' => 'File uploaded successfully',
                'file_path' => '/storage/' . $path,
                'file_name' => $file->getClientOriginalName()
            ]);
        }

        return response()->json(['success' => false, 'message' => 'No file uploaded'], 400);
    }

    // --- ADMIN ENDPOINTS ---

    public function adminIndex()
    {
        $schemes = Scheme::latest()->take(200)->get();
        return response()->json([
            'success' => true,
            'data' => $schemes
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string',
            'provider' => 'required|string',
            'type' => 'required|string',
            'description' => 'required|string',
            'eligibility' => 'required|array',
            'benefits' => 'required|array',
            'budget_allocation' => 'required|numeric',
            'status' => 'required|in:active,inactive',
            'deadline' => 'nullable|date'
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $scheme = Scheme::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Scheme created successfully',
            'data' => $scheme
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $scheme = Scheme::find($id);
        if (!$scheme) {
            return response()->json(['success' => false, 'message' => 'Scheme not found'], 404);
        }

        $scheme->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Scheme updated successfully',
            'data' => $scheme
        ]);
    }

    public function destroy($id)
    {
        $scheme = Scheme::find($id);
        if (!$scheme) {
            return response()->json(['success' => false, 'message' => 'Scheme not found'], 404);
        }

        $scheme->delete();

        return response()->json([
            'success' => true,
            'message' => 'Scheme deleted successfully'
        ]);
    }

    // Resubmit a scheme application (when status is need_changes)
    public function resubmitApplication(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'documents' => 'required|array',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $application = SchemeApplication::where('user_id', $request->user()->id)
            ->where('_id', $id)
            ->first();

        if (!$application) {
            return response()->json(['success' => false, 'message' => 'Application not found'], 404);
        }

        if ($application->status !== 'need_changes') {
            return response()->json(['success' => false, 'message' => 'You can only resubmit applications that require changes.'], 403);
        }

        $application->documents = array_merge($application->documents ?? [], $request->documents);
        $application->status = 'resubmitted';
        
        $timeline = $application->timeline ?? [];
        $timeline[] = [
            'status' => 'resubmitted',
            'message' => 'Application resubmitted by farmer with updated details/documents.',
            'date' => now()->toIso8601String()
        ];
        $application->timeline = $timeline;
        $application->save();

        return response()->json([
            'success' => true,
            'message' => 'Application resubmitted successfully',
            'data' => $application
        ]);
    }

    public function downloadApprovalLetter(Request $request, $id)
    {
        $application = SchemeApplication::with(['scheme', 'farmer'])->find($id);

        if (!$application) {
            return response()->json(['success' => false, 'message' => 'Application not found'], 404);
        }

        // Check if the application belongs to the logged-in user or if the user is an admin
        if ($application->user_id !== $request->user()->id && !in_array($request->user()->role, ['super_admin', 'scheme_admin'])) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        if ($application->status !== 'approved') {
            return response()->json(['success' => false, 'message' => 'Approval letter is only available for approved applications.'], 400);
        }

        $pdf = Pdf::loadView('pdf.approval_letter', ['application' => $application]);
        
        return $pdf->download('Scheme_Approval_Letter_' . $application->reference_number . '.pdf');
    }
}

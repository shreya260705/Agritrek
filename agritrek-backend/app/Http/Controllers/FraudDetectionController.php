<?php

namespace App\Http\Controllers;

use App\Models\FraudAlert;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class FraudDetectionController extends Controller
{
    /**
     * Get all fraud alerts and basic stats.
     */
    public function index()
    {
        $alerts = FraudAlert::orderBy('created_at', 'desc')->get();

        $stats = [
            'critical' => FraudAlert::where('severity', 'Critical')->where('status', 'Open')->count(),
            'investigating' => FraudAlert::where('status', 'Investigating')->count(),
            'resolved' => FraudAlert::where('status', 'Resolved')->count(),
        ];

        return response()->json([
            'alerts' => $alerts->map(function($alert) {
                return [
                    'id' => (string) $alert->_id,
                    'type' => $alert->alert_type,
                    'user' => $alert->related_user_id ?? 'Unknown User',
                    'severity' => $alert->severity,
                    'status' => $alert->status,
                    'date' => $alert->created_at ? $alert->created_at->format('Y-m-d H:i A') : 'N/A',
                    'details' => $alert->details
                ];
            }),
            'stats' => $stats
        ]);
    }

    /**
     * Update the status of a fraud alert.
     */
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:Open,Investigating,Resolved'
        ]);

        $alert = FraudAlert::find($id);

        if (!$alert) {
            return response()->json(['message' => 'Alert not found'], 404);
        }

        $alert->status = $request->status;
        
        if ($request->status === 'Resolved') {
            $alert->resolved_by = $request->user()->id ?? 'System';
        }

        $alert->save();

        return response()->json(['message' => 'Status updated successfully', 'alert' => $alert]);
    }

    /**
     * Generate an AI Threat Report using Gemini.
     */
    public function generateThreatReport(Request $request)
    {
        $openAlerts = FraudAlert::whereIn('status', ['Open', 'Investigating'])
                                ->orderBy('severity', 'desc')
                                ->get();

        if ($openAlerts->isEmpty()) {
            return response()->json([
                'report' => "### No Active Threats\n\nThere are currently no open or investigating fraud alerts. System is secure."
            ]);
        }

        $context = json_encode($openAlerts->map(function($a) {
            return [
                'type' => $a->alert_type,
                'severity' => $a->severity,
                'details' => $a->details
            ];
        })->toArray());

        $prompt = "You are an elite cybersecurity and fraud analysis AI. Analyze the following open fraud alerts from our agricultural platform and generate a concise, actionable Threat Intelligence Report in Markdown format. Summarize the biggest risks and suggest immediate mitigation steps for the admins.\n\nAlerts Data: {$context}";

        $apiKey = env('GEMINI_API_KEY');
        if (!$apiKey) {
            return response()->json(['message' => 'GEMINI_API_KEY is not configured.'], 500);
        }

        try {
            $response = Http::withoutVerifying()
                ->withHeaders(['Content-Type' => 'application/json'])
                ->post('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=' . $apiKey, [
                    'contents' => [['role' => 'user', 'parts' => [['text' => $prompt]]]],
                    'generationConfig' => ['temperature' => 0.4, 'maxOutputTokens' => 1200]
                ]);

            if ($response->successful()) {
                $result = $response->json();
                $replyText = $result['candidates'][0]['content']['parts'][0]['text'] ?? "Failed to generate report.";
                return response()->json(['report' => $replyText]);
            } else {
                return response()->json(['message' => 'Failed to connect to AI matrix: ' . $response->body()], 500);
            }
        } catch (\Exception $e) {
            return response()->json(['message' => 'System failure generating AI report.'], 500);
        }
    }
}

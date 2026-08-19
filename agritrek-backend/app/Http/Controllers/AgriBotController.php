<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Land;
use App\Models\Scheme;
use App\Models\Beneficiary;
use Illuminate\Support\Facades\Http;

class AgriBotController extends Controller
{
    public function chat(Request $request)
    {
        $request->validate([
            'message' => 'required|string',
            'land_id' => 'nullable|string',
        ]);

        $user = $request->user();
        $message = $request->input('message');
        $landId = $request->input('land_id');

        // Fetch land context if land_id is provided
        $landContext = "";
        $land = null;
        if ($landId) {
            $land = Land::where('_id', $landId)->where('user_id', $user->id)->first();
            if ($land) {
                $landContext = "
The user has selected the following land for context:
- Name: {$land->title}
- Location: {$land->village}, {$land->district}, {$land->state}
- Area: {$land->area_acres} acres
- Soil Type: {$land->soil_type} (pH: {$land->soil_ph})
- Current Crop: {$land->current_crop}
- Previous Crop: {$land->previous_crop}
- Irrigation Type: {$land->irrigation_type} (Source: {$land->water_source})
";
            }
        }

        // Fetch active schemes context
        $activeSchemes = Scheme::where('status', 'active')->orWhere('is_active', true)->get(['title', 'type', 'target_audience']);
        $schemesContext = "Available Schemes on Portal:\n";
        foreach($activeSchemes as $sc) {
            $schemesContext .= "- {$sc->title} (Type: {$sc->type})\n";
        }

        // Fetch user beneficiaries
        $beneficiaries = Beneficiary::where('user_id', $user->id)->with('scheme')->get();
        $beneficiaryContext = "User's Active Applications / Beneficiary Status:\n";
        if ($beneficiaries->count() > 0) {
            foreach($beneficiaries as $ben) {
                $title = $ben->scheme ? $ben->scheme->title : 'Unknown Scheme';
                $beneficiaryContext .= "- {$title}: Status is '{$ben->status}'\n";
            }
        } else {
            $beneficiaryContext .= "- No active applications found.\n";
        }

        $systemPrompt = "You are AgriBot, an AI agricultural assistant for the Agri-Trek portal.
Your core directive is to ONLY answer questions related to:
1. Schemes (Yojanas) available on the portal.
2. The farmer's land details and climate/weather impacts on their specific land.
3. Crop suggestions and farming advice based on their land/climate.
4. Their beneficiary status and applications.

If the user asks about ANYTHING ELSE (e.g., movies, politics, programming, general chit-chat not related to agriculture), you MUST politely refuse to answer and state you are exclusively an agricultural assistant for Agri-Trek. Do not hallucinate schemes that are not listed below.

{$landContext}
{$schemesContext}
{$beneficiaryContext}

Give concise, practical, and supportive advice based strictly on this context.";

        $apiKey = env('GEMINI_API_KEY');

        // If an API key is available, use real Gemini AI
        if ($apiKey) {
            try {
                $response = Http::withHeaders([
                    'Content-Type' => 'application/json',
                ])->post('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' . $apiKey, [
                    'contents' => [
                        [
                            'role' => 'user',
                            'parts' => [
                                ['text' => $systemPrompt . "\n\nUser Question: " . $message]
                            ]
                        ]
                    ],
                    'generationConfig' => [
                        'temperature' => 0.4,
                        'maxOutputTokens' => 600,
                    ]
                ]);

                if ($response->successful()) {
                    $result = $response->json();
                    $reply = $result['candidates'][0]['content']['parts'][0]['text'] ?? "I'm sorry, I couldn't process that request right now.";
                    return response()->json(['success' => true, 'reply' => $reply]);
                } else {
                    \Log::error('Gemini API Error: ' . $response->body());
                    $status = $response->status();
                    
                    // Fallback to simulated response if rate limited or API fails
                    return $this->getSimulatedResponse($message, $land, $activeSchemes, $beneficiaries, " (Fallback due to API Error $status)");
                }
            } catch (\Exception $e) {
                \Log::error('Gemini Exception: ' . $e->getMessage());
                return $this->getSimulatedResponse($message, $land, $activeSchemes, $beneficiaries, " (Fallback due to System Error)");
            }
        }

        // If no API key is set
        return $this->getSimulatedResponse($message, $land, $activeSchemes, $beneficiaries, "");
    }

    private function getSimulatedResponse($message, $land, $activeSchemes, $beneficiaries, $suffix = "")
    {
        $messageLower = strtolower($message);
        $reply = "I'm running in simulated mode. I understood your message: '$message'.\n\n";

        if ($land) {
            $reply .= "Based on your land '{$land->title}', I see you have {$land->soil_type} soil and are currently growing {$land->current_crop}. ";
            if (str_contains($messageLower, 'fertilizer') || str_contains($messageLower, 'soil')) {
                $reply .= "For {$land->soil_type} soil, I recommend using organic compost and ensuring proper NPK balance for {$land->current_crop}. ";
            }
            if (str_contains($messageLower, 'weather') || str_contains($messageLower, 'water') || str_contains($messageLower, 'rain')) {
                $reply .= "Your irrigation source is {$land->water_source}. Ensure you maintain moisture levels during dry spells. ";
            }
        }

        if (str_contains($messageLower, 'scheme') || str_contains($messageLower, 'apply')) {
            $reply .= "We currently have " . $activeSchemes->count() . " active schemes available. Check the 'Schemes Library' to apply! ";
        }

        $reply .= "\nThis is a mock response$suffix because the live AI API key is either missing or rate-limited.";

        return response()->json([
            'success' => true,
            'reply' => $reply,
            'simulated' => true
        ]);
    }
}

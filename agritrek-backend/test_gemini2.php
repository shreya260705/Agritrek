<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$response = $kernel->handle(
    $request = Illuminate\Http\Request::capture()
);

use Illuminate\Support\Facades\Http;

$apiKey = env('GEMINI_API_KEY');
if (!$apiKey) {
    echo "No API Key\n";
    exit;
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
     { \"name\": \"Wheat (Predicted)\", \"yield\": 200, \"risk\": 500, \"healthScore\": 800 }
  ],
  \"insights\": [
     { \"title\": \"(Insight Title)\", \"desc\": \"(Short description)\", \"icon\": \"TrendingUp\", \"color\": \"emerald\" }
  ]
}
Make the values realistic based on the specific crop (Wheat) and soil (Loamy). Provide exactly 3 insights. Use 'TrendingUp', 'AlertOctagon', or 'Target' for icons. Use 'emerald', 'orange', 'red', or 'blue' for colors.
Context: Land Context: Name: Wheat Field, Area: 10 acres, Soil: Loamy, Crop: Wheat. ";

$response = Http::withHeaders(['Content-Type' => 'application/json'])
    ->post('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=' . $apiKey, [
        'contents' => [['role' => 'user', 'parts' => [['text' => $prompt]]]],
        'generationConfig' => ['temperature' => 0.4, 'maxOutputTokens' => 1200]
    ]);

if ($response->successful()) {
    echo "SUCCESS:\n";
    print_r($response->json());
} else {
    echo "ERROR:\n";
    echo $response->status() . "\n";
    print_r($response->json());
}

<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$n = \App\Models\Notification::where('type', 'document_upload')->latest()->first();
if ($n) {
    $land = \App\Models\Land::latest()->first();
    $n->land_id = $land->_id;
    $n->document_paths = $land->documents ? collect($land->documents)->pluck('path')->toArray() : ['land_documents/dummy.pdf'];
    $n->save();
    echo "Updated notification! Paths: " . json_encode($n->document_paths) . "\n";
} else {
    echo "No notification found.\n";
}

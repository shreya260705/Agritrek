<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$farmer = App\Models\User::where('role', 'farmer')->first();
echo "Farmer ID: " . $farmer->_id . "\n";

try {
    $found = App\Models\User::where('role', 'farmer')->findOrFail($farmer->_id);
    echo "Found Farmer via findOrFail.\n";
    $found->update(['status' => 'verified']);
    echo "Updated successfully.\n";
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}


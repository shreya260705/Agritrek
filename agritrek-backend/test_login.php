<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use Illuminate\Support\Facades\Hash;

$email = 'amrindersingh.asm@gmail.com';
$password = 'Maan@1313';

$user = User::where('email', $email)->first();

if (!$user) {
    echo "User not found with email: $email\n";
} else {
    echo "User found!\n";
    echo "Name: {$user->name}\n";
    echo "Role: {$user->role}\n";
    echo "Status: {$user->status}\n";
    echo "Email Verified At: " . ($user->email_verified_at ? $user->email_verified_at : 'NULL') . "\n";
    
    if (Hash::check($password, $user->password)) {
        echo "Password MATCHES!\n";
    } else {
        echo "Password DOES NOT MATCH!\n";
    }
}

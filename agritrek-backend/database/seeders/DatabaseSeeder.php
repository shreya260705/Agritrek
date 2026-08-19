<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Check if super admin already exists
        if (!User::where('email', 'superadmin@agritrek.com')->exists()) {
            User::create([
                'name' => 'System Super Admin',
                'email' => 'superadmin@agritrek.com',
                'password' => Hash::make('SuperSecret123!'),
                'role' => 'super_admin',
                'status' => 'active',
            ]);
            $this->command->info('Super Admin created: superadmin@agritrek.com / SuperSecret123!');
        } else {
            $this->command->info('Super Admin already exists.');
        }

        $this->call([
            AdminSeeder::class,
            SchemeSeeder::class,
        ]);
    }
}

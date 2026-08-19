<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\FarmerProfile;
use App\Models\Land;
use App\Models\DroneAnalysis;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Carbon\Carbon;

class DemoDataSeeder extends Seeder
{
    public function run()
    {
        $this->command->info('Seeding Demo Data for Admin Portal...');

        // Create 3 Mock Farmers
        $farmersData = [
            [
                'name' => 'Rajinder Singh',
                'email' => 'rajinder@example.com',
                'state' => 'Punjab',
                'district' => 'Ludhiana',
                'phone' => '9876543210'
            ],
            [
                'name' => 'Amit Kumar',
                'email' => 'amit@example.com',
                'state' => 'Haryana',
                'district' => 'Karnal',
                'phone' => '9876543211'
            ],
            [
                'name' => 'Prakash Patel',
                'email' => 'prakash@example.com',
                'state' => 'Gujarat',
                'district' => 'Surat',
                'phone' => '9876543212'
            ]
        ];

        $locations = [
            // Punjab
            ['lat' => 30.900965, 'lng' => 75.857277, 'soil' => 'alluvial', 'crop' => 'Wheat'],
            ['lat' => 31.326015, 'lng' => 75.576182, 'soil' => 'alluvial', 'crop' => 'Rice'],
            // Haryana
            ['lat' => 29.685692, 'lng' => 76.990482, 'soil' => 'sandy', 'crop' => 'Mustard'],
            ['lat' => 29.969512, 'lng' => 76.878282, 'soil' => 'clay', 'crop' => 'Sugarcane'],
            // Gujarat
            ['lat' => 21.170240, 'lng' => 72.831061, 'soil' => 'black', 'crop' => 'Cotton'],
        ];

        $locationIdx = 0;

        foreach ($farmersData as $data) {
            // Create User
            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => Hash::make('password123'),
                'role' => 'farmer',
                'status' => 'pending',
                'email_verified_at' => Carbon::now(),
            ]);

            // Create Profile
            FarmerProfile::create([
                'user_id' => $user->_id,
                'phone_number' => $data['phone'],
                'state' => $data['state'],
                'district' => $data['district'],
                'aadhar_number' => '1234567890' . rand(10, 99)
            ]);

            // Create 1-2 Lands for each farmer
            $numLands = rand(1, 2);
            for ($i = 0; $i < $numLands; $i++) {
                if ($locationIdx >= count($locations))
                    $locationIdx = 0;
                $loc = $locations[$locationIdx++];

                $land = Land::create([
                    'user_id' => $user->_id,
                    'title' => 'Plot ' . chr(65 + $i) . ' - ' . $data['district'],
                    'state' => $data['state'],
                    'district' => $data['district'],
                    'village' => 'Village ' . rand(1, 10),
                    'area_acres' => rand(5, 50),
                    'soil_type' => $loc['soil'],
                    'current_crop' => $loc['crop'],
                    'irrigation_type' => 'drip_irrigation',
                    'latitude' => $loc['lat'] + (rand(-100, 100) / 10000), // slight randomization
                    'longitude' => $loc['lng'] + (rand(-100, 100) / 10000),
                    'status' => 'pending',
                ]);

                // Create Drone Analysis for the land
                DroneAnalysis::create([
                    'land_id' => $land->_id,
                    'productivity_score' => rand(40, 95),
                    'ai_cluster' => 'Cluster ' . rand(1, 5),
                    'trajectory_analysis' => true,
                    'created_at' => Carbon::now()->subHours(rand(1, 48)),
                ]);
            }
        }

        $this->command->info('Demo data seeded successfully!');
    }
}

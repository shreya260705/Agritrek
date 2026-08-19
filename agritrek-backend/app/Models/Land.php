<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class Land extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'lands';

    protected $fillable = [
        'user_id',
        'title',
        'state',
        'district',
        'village',
        'area_acres',
        'land_category',
        
        // Step 3: Soil & Crop
        'soil_type',
        'soil_ph',
        'soil_moisture',
        'soil_fertility',
        'soil_color',
        'current_crop',
        'previous_crop',
        'crop_season',
        'farming_type',
        'expected_yield',
        
        // Step 4: Irrigation
        'irrigation_type',
        'water_source',
        'irrigation_frequency',
        'water_availability',

        // Step 5: Drone & Aerial
        'drone_survey_available',
        'survey_date',
        'drone_images',
        'aerial_images',
        'flight_path_data',
        'scan_notes',

        // Step 2 & General
        'ownership_type',
        'latitude',
        'longitude',
        'polygon_coordinates', // GeoJSON or simple array of lat/lng
        'images', // Array of image paths
        'description',
        'status', // 'active', 'inactive', 'pending_verification', 'under_verification', 'approved', 'rejected'
        'admin_remarks',
        'verification_history',
        'documents',
    ];

    protected $casts = [
        'area_acres' => 'float',
        'latitude' => 'float',
        'longitude' => 'float',
        'drone_survey_available' => 'boolean',
        'soil_ph' => 'float',
    ];

    public function farmer()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}

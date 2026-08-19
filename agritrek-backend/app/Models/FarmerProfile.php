<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class FarmerProfile extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'farmer_profiles';

    protected $fillable = [
        'user_id',
        'phone_number',
        'address',
        'state',
        'district',
        'village',
        'aadhar_number',
        'pan_number',
        'profile_image',
        'preferred_language',
        'total_land_area_acres',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}

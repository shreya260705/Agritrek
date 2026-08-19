<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class SchemeApplication extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'scheme_applications';

    protected $fillable = [
        'reference_number',
        'user_id',
        'scheme_id',
        'land_id', // Optional, if application is specific to a land
        'status', // 'submitted', 'under_review', 'need_changes', 'resubmitted', 'approved', 'rejected'
        'documents', // Array of file paths or document references
        'timeline', // Array of status changes with timestamps and remarks
        'remarks', // Admin remarks
        'rejection_reason',
    ];

    protected $casts = [
        'documents' => 'array',
        'timeline' => 'array',
    ];

    public function farmer()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function scheme()
    {
        return $this->belongsTo(Scheme::class, 'scheme_id');
    }

    public function land()
    {
        return $this->belongsTo(Land::class, 'land_id');
    }
}

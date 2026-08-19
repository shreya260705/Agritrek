<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class Beneficiary extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'beneficiaries';

    protected $fillable = [
        'beneficiary_id',
        'user_id',
        'scheme_id',
        'scheme_application_id',
        'approval_date',
        'benefit_status', // 'pending', 'processing', 'disbursed', 'failed', 'on_hold', 'completed'
        'distribution_date',
        'transaction_id',
        'remarks',
        'benefits_received', // Array or string detailing benefits
        'total_benefit_amount',
        'installments',
        'transaction_history',
        'risk_level',
        'eligibility_verified',
        'restore_requested'
    ];

    protected $casts = [
        'approval_date' => 'datetime',
        'distribution_date' => 'datetime',
        'benefits_received' => 'array',
        'installments' => 'array',
        'transaction_history' => 'array',
        'eligibility_verified' => 'boolean',
        'restore_requested' => 'boolean'
    ];

    public function farmer()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function scheme()
    {
        return $this->belongsTo(Scheme::class, 'scheme_id');
    }

    public function application()
    {
        return $this->belongsTo(SchemeApplication::class, 'scheme_application_id');
    }
}

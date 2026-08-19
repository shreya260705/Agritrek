<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class Scheme extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'schemes';

    protected $fillable = [
        'title',
        'provider',
        'type',
        'description',
        'eligibility',
        'benefits',
        'application_process',
        'required_documents', // Array of document types
        'budget_allocation',
        'status', // 'active', 'inactive'
        'deadline_date',
    ];

    protected $casts = [
        'eligibility' => 'array',
        'benefits' => 'array',
        'application_process' => 'array',
        'required_documents' => 'array',
        'deadline_date' => 'datetime',
    ];
}

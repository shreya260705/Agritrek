<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class ActivityLog extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'activity_logs';

    protected $fillable = [
        'user_id',
        'user_type', // Admin, Farmer
        'action', // login, approve_scheme, update_profile
        'module', // Auth, Scheme, GIS
        'description',
        'ip_address',
        'user_agent'
    ];
}

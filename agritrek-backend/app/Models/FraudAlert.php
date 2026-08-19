<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class FraudAlert extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'fraud_alerts';

    protected $fillable = [
        'alert_type', // duplicate_application, fake_document, suspicious_activity
        'severity', // low, medium, high, critical
        'details', // JSON payload with specifics
        'related_user_id',
        'status', // open, investigated, closed
        'resolved_by'
    ];
}

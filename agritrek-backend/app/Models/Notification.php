<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class Notification extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'notifications';

    protected $fillable = [
        'title',
        'message',
        'type', // info, warning, alert, scheme
        'target_audience', // all, farmers, admins, specific_region
        'sender_id',
        'is_read',
        'read_by',
        'user_id',
        'read',
        'land_id',
        'document_paths'
    ];
}

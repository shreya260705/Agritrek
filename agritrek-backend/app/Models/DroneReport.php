<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class DroneReport extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'drone_reports';

    protected $fillable = [
        'drone_id',
        'flight_path', // Array of coordinates
        'scanned_area', // GeoJSON polygon
        'objects_detected',
        'status', // in_progress, completed, failed
        'operator_id'
    ];
}

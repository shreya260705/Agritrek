<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class ClusterReport extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'cluster_reports';

    protected $fillable = [
        'region',
        'cluster_type', // productivity, health, risk
        'ai_confidence_score',
        'geojson_data', // To store polygon coordinates
        'metrics', // JSON containing health index, irrigation efficiency
        'generated_by_drone_id'
    ];
}

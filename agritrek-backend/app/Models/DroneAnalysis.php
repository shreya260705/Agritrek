<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class DroneAnalysis extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'drone_analyses';

    protected $fillable = [
        'land_id',
        'drone_images',
        'panorama_images',
        'crop_images',
        'irrigation_images',
        'ai_cluster',
        'productivity_score',
        'trajectory_analysis',
        'heatmap_config',
        'ai_report',
    ];

    protected $casts = [
        'drone_images' => 'array',
        'panorama_images' => 'array',
        'crop_images' => 'array',
        'irrigation_images' => 'array',
        'productivity_score' => 'integer',
        'trajectory_analysis' => 'boolean',
        'heatmap_config' => 'array',
    ];

    public function land()
    {
        return $this->belongsTo(Land::class, 'land_id');
    }
}

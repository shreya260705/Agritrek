<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class LandDocument extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'land_documents';

    protected $fillable = [
        'land_id',
        'document_type', // 'ownership_cert', 'aadhaar', 'pan', 'other'
        'file_path',
        'file_name',
        'file_size',
        'mime_type',
        'status', // 'pending', 'verified', 'rejected'
        'remarks', // Admin remarks
    ];

    public function land()
    {
        return $this->belongsTo(Land::class, 'land_id');
    }
}

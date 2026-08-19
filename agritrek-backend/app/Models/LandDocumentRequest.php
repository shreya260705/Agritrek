<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class LandDocumentRequest extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'land_document_requests';

    protected $fillable = [
        'land_id',
        'admin_id',
        'admin_message',
        'requested_documents', // Array of document names/types
        'status', // 'pending', 'fulfilled'
    ];

    protected $casts = [
        'requested_documents' => 'array',
    ];

    public function land()
    {
        return $this->belongsTo(Land::class, 'land_id');
    }

    public function admin()
    {
        return $this->belongsTo(Admin::class, 'admin_id');
    }
}

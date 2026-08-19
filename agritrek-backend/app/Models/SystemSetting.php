<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class SystemSetting extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'system_settings';

    protected $fillable = [
        'key',
        'value',
        'type', // string, boolean, json
        'group', // general, security, api, email
        'updated_by'
    ];
}

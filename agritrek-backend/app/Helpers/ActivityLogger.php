<?php

namespace App\Helpers;

use App\Models\ActivityLog;
use Illuminate\Support\Facades\Request;

class ActivityLogger
{
    public static function log($userId, $userType, $action, $module, $description = null)
    {
        try {
            ActivityLog::create([
                'user_id' => (string) $userId,
                'user_type' => $userType,
                'action' => $action,
                'module' => $module,
                'description' => $description,
                'ip_address' => Request::ip(),
                'user_agent' => Request::userAgent()
            ]);
        } catch (\Exception $e) {
            \Log::error('Failed to write activity log: ' . $e->getMessage());
        }
    }
}

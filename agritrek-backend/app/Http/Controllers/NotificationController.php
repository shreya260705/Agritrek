<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $userId = $request->user()->id;
        
        // If user is a super-admin (or any admin role) or an Admin model, fetch system-wide admin notifications
        if ($request->user() instanceof \App\Models\Admin || in_array($request->user()->role, ['super_admin', 'super-admin', 'admin', 'gis_admin', 'gis-admin'])) {
            $notifications = Notification::whereIn('user_id', ['admin', 'all', 'all_admins'])->latest()->get();
        } else {
            $notifications = Notification::whereIn('user_id', [$userId, 'all', 'all_farmers'])->latest()->get();
        }

        return response()->json([
            'success' => true,
            'data' => $notifications
        ]);
    }

    public function markAsRead(Request $request, $id)
    {
        $userId = $request->user()->id;
        if ($request->user() instanceof \App\Models\Admin || in_array($request->user()->role, ['super_admin', 'super-admin', 'admin', 'gis_admin', 'gis-admin'])) {
            $notification = Notification::whereIn('user_id', ['admin', 'all', 'all_admins'])->find($id);
        } else {
            $notification = Notification::whereIn('user_id', [$userId, 'all', 'all_farmers'])->find($id);
        }
        
        if ($notification) {
            $notification->read = true;
            $notification->save();
        }

        return response()->json([
            'success' => true
        ]);
    }

    public function getBroadcasts(Request $request)
    {
        // Only fetch notifications that were sent as broadcasts
        $broadcasts = Notification::whereIn('user_id', ['all', 'all_farmers', 'all_admins'])->latest()->get();
        
        return response()->json([
            'success' => true,
            'data' => $broadcasts
        ]);
    }

    public function broadcast(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'message' => 'required|string',
            'audience' => 'required|in:All Users,Only Farmers,Only Admins',
            'type' => 'required|string'
        ]);

        $userIdTarget = 'all';
        if ($validated['audience'] === 'Only Farmers') {
            $userIdTarget = 'all_farmers';
        } elseif ($validated['audience'] === 'Only Admins') {
            $userIdTarget = 'all_admins';
        }

        $notification = Notification::create([
            'user_id' => $userIdTarget,
            'title' => $validated['title'],
            'message' => $validated['message'],
            'type' => strtolower(str_replace(' ', '_', $validated['type'])),
            'read' => false,
            'is_broadcast' => true, // Logical flag
            'audience' => $validated['audience'] // Store original audience for frontend display
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Broadcast sent successfully',
            'data' => $notification
        ]);
    }
}

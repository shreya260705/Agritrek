<?php

namespace App\Http\Controllers;

use App\Models\Admin;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AdminAuthController extends Controller
{
    // Login logic moved to Unified AuthController

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        
        return response()->json([
            'message' => 'Logged out successfully'
        ]);
    }

    public function createAdmin(Request $request)
    {
        // Only super_admin can hit this (protected by middleware)
        $request->validate([
            'admin_id' => 'required|string|unique:admins',
            'name' => 'required|string|max:255',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $admin = Admin::create([
            'admin_id' => $request->admin_id,
            'name' => $request->name,
            'password' => Hash::make($request->password),
            'role' => 'admin',
            'created_by' => $request->user()->_id, // MongoDB ID of super_admin
            'status' => 'active',
        ]);

        return response()->json([
            'message' => 'Admin created successfully',
            'admin' => $admin
        ], 201);
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Admin;
use App\Mail\VerifyEmailMail;
use App\Mail\ResetPasswordMail;
use App\Models\PasswordResetToken;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Carbon\Carbon;

class AuthController extends Controller
{
    private function generateOtp()
    {
        return str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    }

    private function getAdminPermissions($admin)
    {
        if ($admin->role === 'super_admin') {
            $setting = \App\Models\SystemSetting::where('key', 'roles_permissions')->first();
            if ($setting) {
                $data = json_decode($setting->value, true);
                return $data['permissions']['super_admin'] ?? [];
            }
            $modules = [
              'Dashboard & Analytics', 'Admin Management', 'Farmer Verification', 'GIS Monitoring',
              'AI Cluster Analytics', 'Drone & Trajectory Monitoring', 'Fraud Detection System', 'System Settings'
            ];
            return array_fill_keys($modules, true);
        }

        if (!empty($admin->permissions)) {
            return $admin->permissions;
        }

        $setting = \App\Models\SystemSetting::where('key', 'roles_permissions')->first();
        if ($setting) {
            $data = json_decode($setting->value, true);
            return $data['permissions'][$admin->role] ?? [];
        }

        return [];
    }

    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8|confirmed',
        ], [
            'email.unique' => 'Email already exists! Please log in to continue.',
        ]);

        $token = Str::random(40);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => 'farmer',
            'status' => 'active',
            'otp' => $token, // Using otp field to store the verify token
            'otp_expires_at' => Carbon::now()->addMinutes(10),
            'email_verified_at' => null,
        ]);

        $verifyUrl = env('FRONTEND_URL', 'http://localhost:5173') . "/verify-email?email={$user->email}&token={$token}";

        // Send Verification email
        try {
            Mail::to($user->email)->send(new VerifyEmailMail($verifyUrl));
        } catch (\Exception $e) {
            \Log::error('Mail failed: ' . $e->getMessage());
        }

        // We don't log them in yet, we just return success so they can verify
        return response()->json([
            'message' => 'Registration successful. Please check your email for the verification link.',
            'require_verification' => true,
            'email' => $user->email
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'identifier' => 'required|string',
            'password' => 'required',
        ]);

        $identifier = $request->identifier;
        
        // 1. Check if the identifier belongs to a User (Farmer / Super Admin usually via Email)
        $user = User::where('email', $identifier)->first();
        $modelType = 'user';

        // 2. If not found, check if it belongs to an Admin (via admin_id)
        if (! $user) {
            $user = Admin::where('admin_id', $identifier)->orWhere('email', $identifier)->first();
            $modelType = 'admin';
        }

        $fraudService = new \App\Services\FraudDetectionService();
        $ipAddress = $request->ip();

        // 3. Verify existence and password
        if (! $user || ! Hash::check($request->password, $user->password)) {
            $fraudService->analyzeFailedLogin($identifier, $ipAddress);
            throw ValidationException::withMessages([
                'identifier' => ['Invalid credentials provided.'],
            ]);
        }

        $fraudService->clearFailedLogin($identifier);

        // 4. Verify email for farmers
        if ($modelType === 'user' && $user->role === 'farmer' && is_null($user->email_verified_at)) {
            return response()->json([
                'message' => 'Email not verified. Please check your email for the verification link.',
                'require_verification' => true,
                'email' => $user->email
            ], 403);
        }

        // 5. Verify account status
        if (!in_array($user->status, ['active', 'verified'])) {
            return response()->json(['message' => 'Account is inactive or pending. Contact Support.'], 403);
        }

        // Delete old tokens to prevent buildup
        $user->tokens()->delete();

        // Issue token
        $tokenName = $modelType === 'admin' ? 'admin_token' : 'auth_token';
        $token = $user->createToken($tokenName)->plainTextToken;

        $permissions = [];
        if ($modelType === 'admin') {
            $permissions = $this->getAdminPermissions($user);
        }

        $roleName = $modelType === 'user' ? ($user->role === 'farmer' ? 'Farmer' : 'User') : 'Admin';
        \App\Models\ActivityLog::create([
            'user_id' => $user->_id ?? $user->id,
            'user_type' => $roleName,
            'action' => "{$roleName} {$user->name} logged in",
            'module' => 'Auth',
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent()
        ]);

        return response()->json([
            'user' => $user,
            'token' => $token,
            'role' => $user->role, // explicitly return role for frontend routing
            'permissions' => $permissions,
            'message' => 'Login successful',
        ]);
    }

    public function verifyEmail(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'token' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user) {
            return response()->json(['message' => 'User not found.'], 404);
        }

        if ($user->email_verified_at) {
            return response()->json(['message' => 'Email already verified. You can login.'], 400);
        }

        if ($user->otp !== $request->token || Carbon::parse($user->otp_expires_at)->isPast()) {
            return response()->json(['message' => 'Invalid or expired verification link.'], 400);
        }

        $user->update([
            'email_verified_at' => Carbon::now(),
            'otp' => null,
            'otp_expires_at' => null,
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Email successfully verified.',
            'user' => $user,
            'token' => $token,
            'role' => $user->role,
        ]);
    }

    public function resendVerification(Request $request)
    {
        $request->validate(['email' => 'required|email']);
        $user = User::where('email', $request->email)->first();

        if (!$user || $user->email_verified_at) {
            return response()->json(['message' => 'Invalid request.'], 400);
        }

        $token = Str::random(40);
        $user->update([
            'otp' => $token,
            'otp_expires_at' => Carbon::now()->addMinutes(10),
        ]);

        $verifyUrl = env('FRONTEND_URL', 'http://localhost:5173') . "/verify-email?email={$user->email}&token={$token}";

        try {
            Mail::to($user->email)->send(new VerifyEmailMail($verifyUrl));
        } catch (\Exception $e) {
            \Log::error('Mail failed: ' . $e->getMessage());
        }

        return response()->json(['message' => 'A new verification link has been sent.']);
    }

    public function forgotPassword(Request $request)
    {
        $request->validate(['email' => 'required|email']);
        
        $user = User::where('email', $request->email)->first();
        if (!$user) {
            $user = Admin::where('email', $request->email)->first();
        }

        if (!$user) {
            return response()->json(['message' => 'No account found with this email.'], 404);
        }

        $token = Str::random(60);

        PasswordResetToken::create([
            'email' => $request->email,
            'token' => Hash::make($token),
            'expires_at' => Carbon::now()->addMinutes(10),
            'used' => false,
        ]);

        try {
            Mail::to($user->email)->send(new ResetPasswordMail($token, $user->email));
        } catch (\Exception $e) {
            \Log::error('Mail failed: ' . $e->getMessage());
        }

        return response()->json(['message' => 'Reset link sent to your email.']);
    }

    public function validateResetToken(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'token' => 'required|string',
        ]);

        $resetRecord = PasswordResetToken::where('email', $request->email)
                                        ->where('used', false)
                                        ->orderBy('created_at', 'desc')
                                        ->first();

        if (!$resetRecord || !Hash::check($request->token, $resetRecord->token) || Carbon::parse($resetRecord->expires_at)->isPast()) {
            return response()->json(['message' => 'Invalid or expired link.'], 400);
        }

        return response()->json(['message' => 'Token is valid.']);
    }

    public function resetPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'token' => 'required|string',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $resetRecord = PasswordResetToken::where('email', $request->email)
                                        ->where('used', false)
                                        ->orderBy('created_at', 'desc')
                                        ->first();

        if (!$resetRecord || !Hash::check($request->token, $resetRecord->token) || Carbon::parse($resetRecord->expires_at)->isPast()) {
            return response()->json(['message' => 'Invalid or expired link.'], 400);
        }

        $user = User::where('email', $request->email)->first();
        if (!$user) {
            $user = Admin::where('email', $request->email)->first();
        }

        if (!$user) {
            return response()->json(['message' => 'User not found.'], 404);
        }

        $user->update([
            'password' => Hash::make($request->password),
        ]);

        $resetRecord->update(['used' => true]);
        
        // Invalidate all other tokens for this email
        PasswordResetToken::where('email', $request->email)->update(['used' => true]);

        return response()->json(['message' => 'Password has been successfully reset.']);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        
        return response()->json([
            'message' => 'Logged out successfully'
        ]);
    }

    public function profile(Request $request)
    {
        $user = $request->user();
        $permissions = [];
        
        if ($user instanceof Admin) {
            $permissions = $this->getAdminPermissions($user);
        }

        return response()->json([
            'user' => $user,
            'permissions' => $permissions
        ]);
    }
}

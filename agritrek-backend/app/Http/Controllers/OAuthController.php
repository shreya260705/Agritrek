<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Admin;
use Illuminate\Http\Request;
use Laravel\Socialite\Facades\Socialite;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Carbon\Carbon;

class OAuthController extends Controller
{
    public function redirectToGoogle(Request $request)
    {
        $action = $request->query('action', 'login');
        return Socialite::driver('google')->stateless()->with(['state' => $action])->redirect();
    }

    public function handleGoogleCallback(Request $request)
    {
        $action = $request->query('state', 'login');

        try {
            $googleUser = Socialite::driver('google')->stateless()->user();
        } catch (\Exception $e) {
            return redirect(env('FRONTEND_URL', 'http://localhost:5173') . '/login?error=Google authentication failed.');
        }

        $email = $googleUser->getEmail();
        $googleId = $googleUser->getId();
        $name = $googleUser->getName();

        // 1. Check if an Admin exists with this email
        $admin = Admin::where('email', $email)->first();
        if ($admin) {
            if ($action === 'signup') {
                return redirect(env('FRONTEND_URL', 'http://localhost:5173') . '/register?error=Email already exists! Please log in to continue.');
            }

            if (!$admin->google_id) {
                $admin->update(['google_id' => $googleId]);
            }
            
            if ($admin->status !== 'active') {
                return redirect(env('FRONTEND_URL', 'http://localhost:5173') . '/login?error=Admin account is inactive.');
            }

            $admin->tokens()->delete();
            $token = $admin->createToken('admin_token')->plainTextToken;
            return redirect(env('FRONTEND_URL', 'http://localhost:5173') . "/login?token={$token}&role={$admin->role}");
        }

        // 2. Look for existing Farmer/User
        $user = User::where('email', $email)->first();

        if ($user) {
            if ($action === 'signup') {
                return redirect(env('FRONTEND_URL', 'http://localhost:5173') . '/register?error=Email already exists! Please log in to continue.');
            }

            if (!$user->google_id) {
                $user->update(['google_id' => $googleId]);
            }
            if (!$user->email_verified_at) {
                $user->update(['email_verified_at' => Carbon::now()]);
            }
        } else {
            if ($action === 'login') {
                return redirect(env('FRONTEND_URL', 'http://localhost:5173') . '/login?error=Account does not exist. Please register first.');
            }

            // Create a new Farmer account via Google Signup, requiring email verification
            $token = Str::random(40);
            
            $user = User::create([
                'name' => $name,
                'email' => $email,
                'password' => Hash::make(Str::random(24)),
                'role' => 'farmer',
                'status' => 'active',
                'google_id' => $googleId,
                'otp' => $token,
                'otp_expires_at' => Carbon::now()->addMinutes(10),
                'email_verified_at' => null,
            ]);

            $verifyUrl = env('FRONTEND_URL', 'http://localhost:5173') . "/verify-email?email={$user->email}&token={$token}";

            try {
                \Illuminate\Support\Facades\Mail::to($email)->send(new \App\Mail\VerifyEmailMail($verifyUrl));
            } catch (\Exception $e) {
                \Log::error('Mail failed: ' . $e->getMessage());
            }

            return redirect(env('FRONTEND_URL', 'http://localhost:5173') . "/verify-email?email={$email}");
        }

        if ($user->status !== 'active') {
            return redirect(env('FRONTEND_URL', 'http://localhost:5173') . '/login?error=Account is inactive.');
        }

        // Issue token
        $user->tokens()->delete();
        $token = $user->createToken('auth_token')->plainTextToken;
        
        return redirect(env('FRONTEND_URL', 'http://localhost:5173') . "/login?token={$token}&role={$user->role}");
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\FarmerProfile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class FarmerProfileController extends Controller
{
    public function show(Request $request)
    {
        $profile = FarmerProfile::where('user_id', $request->user()->id)->first();
        
        if (!$profile) {
            // Create a default empty profile if none exists
            $profile = FarmerProfile::create([
                'user_id' => $request->user()->id
            ]);
        }

        // Return with user data
        $profile->load('user');

        return response()->json([
            'success' => true,
            'data' => $profile
        ]);
    }

    public function update(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'phone_number' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'state' => 'nullable|string',
            'district' => 'nullable|string',
            'village' => 'nullable|string',
            'aadhar_number' => 'nullable|string',
            'pan_number' => 'nullable|string',
            'preferred_language' => 'nullable|string',
            // image handling would be separate
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $profile = FarmerProfile::where('user_id', $request->user()->id)->first();
        
        if (!$profile) {
            $profile = new FarmerProfile(['user_id' => $request->user()->id]);
        }

        $profile->fill($request->all());
        $profile->save();

        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully',
            'data' => $profile
        ]);
    }
}

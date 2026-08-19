<?php

namespace App\Http\Controllers;

use App\Models\Land;
use App\Models\LandDocumentRequest;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
// use Illuminate\Support\Facades\Mail; // Will use later
// use App\Mail\LandVerificationMail;

class LandVerificationController extends Controller
{
    public function index(Request $request)
    {
        $status = $request->query('status');
        
        $query = Land::with('farmer');
        
        if ($status) {
            $query->where('status', $status);
        }

        $lands = $query->latest()->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $lands
        ]);
    }

    public function show($id)
    {
        $land = Land::with('farmer', 'documents')->find($id);
        
        if (!$land) {
            return response()->json(['success' => false, 'message' => 'Land not found'], 404);
        }

        $documentRequests = LandDocumentRequest::where('land_id', $id)->latest()->get();

        return response()->json([
            'success' => true,
            'data' => [
                'land' => $land,
                'documentRequests' => $documentRequests
            ]
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|in:approved,rejected,under_verification',
            'remarks' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $land = Land::find($id);
        if (!$land) {
            return response()->json(['success' => false, 'message' => 'Land not found'], 404);
        }

        $oldStatus = $land->status;
        $newStatus = $request->status;
        $remarks = $request->remarks ?? '';

        $land->status = $newStatus;
        $land->admin_remarks = $remarks;
        
        $history = $land->verification_history ?? [];
        $history[] = [
            'status' => $newStatus,
            'remarks' => $remarks,
            'timestamp' => now()->toIso8601String(),
            'admin_id' => $request->user()->id ?? 'system'
        ];
        $land->verification_history = $history;
        $land->save();

        // Send Notification
        Notification::create([
            'user_id' => $land->user_id,
            'title' => "Land Verification Status Updated",
            'message' => "Your land '{$land->title}' status has been updated to {$newStatus}.",
            'type' => 'land_verification',
            'read' => false
        ]);

        \App\Models\ActivityLog::create([
            'user_id' => $request->user()->id ?? 'system',
            'user_type' => 'Admin',
            'action' => "Updated land '{$land->title}' verification status to {$newStatus}",
            'module' => 'GIS',
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent()
        ]);

        try {
            \Illuminate\Support\Facades\Mail::to($land->farmer->email)->send(new \App\Mail\LandVerificationMail($land, $newStatus, $remarks));
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error("Failed to send land verification email: " . $e->getMessage());
        }

        return response()->json([
            'success' => true,
            'message' => 'Land status updated successfully',
            'data' => $land
        ]);
    }

    public function requestDocuments(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'admin_message' => 'required|string',
            'requested_documents' => 'required|array'
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $land = Land::find($id);
        if (!$land) {
            return response()->json(['success' => false, 'message' => 'Land not found'], 404);
        }

        $docRequest = LandDocumentRequest::create([
            'land_id' => $land->_id,
            'admin_id' => $request->user()->id ?? 'system',
            'admin_message' => $request->admin_message,
            'requested_documents' => $request->requested_documents,
            'status' => 'pending'
        ]);

        $land->status = 'under_verification';
        
        $history = $land->verification_history ?? [];
        $history[] = [
            'status' => 'under_verification',
            'remarks' => 'Additional documents requested.',
            'timestamp' => now()->toIso8601String(),
            'admin_id' => $request->user()->id ?? 'system'
        ];
        $land->verification_history = $history;
        $land->save();

        Notification::create([
            'user_id' => $land->user_id,
            'title' => "Additional Documents Requested",
            'message' => "Admin has requested additional documents for your land '{$land->title}'. Message: {$request->admin_message}",
            'type' => 'document_request',
            'read' => false
        ]);

        try {
            \Illuminate\Support\Facades\Mail::to($land->farmer->email)->send(new \App\Mail\LandVerificationMail($land, 'document_request', $request->admin_message));
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error("Failed to send document request email: " . $e->getMessage());
        }

        return response()->json([
            'success' => true,
            'message' => 'Document request sent successfully',
            'data' => $docRequest
        ]);
    }
}

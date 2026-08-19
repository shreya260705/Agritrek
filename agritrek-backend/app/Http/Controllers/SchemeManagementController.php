<?php

namespace App\Http\Controllers;

use App\Models\SchemeApplication;
use App\Models\Beneficiary;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Mail;
use App\Mail\SchemeApprovalMail;
use Barryvdh\DomPDF\Facade\Pdf;

class SchemeManagementController extends Controller
{
    public function index(Request $request)
    {
        $status = $request->query('status');
        
        $query = SchemeApplication::with(['farmer', 'scheme', 'land']);
        
        if ($status) {
            $query->where('status', $status);
        }

        $applications = $query->latest()->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $applications
        ]);
    }

    public function show($id)
    {
        $application = SchemeApplication::with(['farmer', 'scheme', 'land'])->find($id);
        
        if (!$application) {
            return response()->json(['success' => false, 'message' => 'Application not found'], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $application
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|in:approved,rejected,under_review,need_changes',
            'remarks' => 'nullable|string',
            'rejection_reason' => 'required_if:status,rejected|string'
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $application = SchemeApplication::find($id);
        if (!$application) {
            return response()->json(['success' => false, 'message' => 'Application not found'], 404);
        }

        $newStatus = $request->status;
        $remarks = $request->remarks ?? '';

        $application->status = $newStatus;
        $application->remarks = $remarks;
        
        if ($newStatus === 'rejected' && $request->has('rejection_reason')) {
            $application->rejection_reason = $request->rejection_reason;
        }

        $timeline = $application->timeline ?? [];
        $timeline[] = [
            'status' => $newStatus,
            'remarks' => $remarks,
            'timestamp' => now()->toIso8601String(),
            'admin_id' => $request->user()->id ?? 'system'
        ];
        $application->timeline = $timeline;
        $application->save();

        // If Approved, convert to Beneficiary
        if ($newStatus === 'approved') {
            $beneficiaryId = 'BEN' . substr(strtoupper(uniqid()), -6);
            
            // Dynamic Workflow Calculation
            $schemeType = strtolower($application->scheme->type ?? 'financial');
            $installments = [];
            $totalAmount = 0;

            if (in_array($schemeType, ['financial', 'loan'])) {
                $totalAmount = $application->scheme->financial_amount ?? 6000;
                $numInst = $application->scheme->installments_count ?? 3;
                $instAmount = round($totalAmount / $numInst, 2);
                
                for ($i = 1; $i <= $numInst; $i++) {
                    $installments[] = [
                        'installmentNo' => $i,
                        'title' => "Installment {$i}",
                        'amount' => $instAmount,
                        'status' => 'pending',
                        'transactionId' => null,
                        'releaseDate' => null,
                        'remarks' => null,
                        'is_financial' => true
                    ];
                }
            } elseif ($schemeType === 'service') {
                $installments = [
                    ['installmentNo' => 1, 'title' => 'Initiate Service Request', 'amount' => null, 'status' => 'pending', 'transactionId' => null, 'releaseDate' => null, 'remarks' => null, 'is_financial' => false],
                    ['installmentNo' => 2, 'title' => 'Service Execution & Analysis', 'amount' => null, 'status' => 'pending', 'transactionId' => null, 'releaseDate' => null, 'remarks' => null, 'is_financial' => false],
                    ['installmentNo' => 3, 'title' => 'Final Report Delivery', 'amount' => null, 'status' => 'pending', 'transactionId' => null, 'releaseDate' => null, 'remarks' => null, 'is_financial' => false]
                ];
            } elseif ($schemeType === 'equipment') {
                $installments = [
                    ['installmentNo' => 1, 'title' => 'Equipment Procurement', 'amount' => null, 'status' => 'pending', 'transactionId' => null, 'releaseDate' => null, 'remarks' => null, 'is_financial' => false],
                    ['installmentNo' => 2, 'title' => 'Delivery & Transport', 'amount' => null, 'status' => 'pending', 'transactionId' => null, 'releaseDate' => null, 'remarks' => null, 'is_financial' => false],
                    ['installmentNo' => 3, 'title' => 'Verification & Handover', 'amount' => null, 'status' => 'pending', 'transactionId' => null, 'releaseDate' => null, 'remarks' => null, 'is_financial' => false]
                ];
            } else {
                $installments = [
                    ['installmentNo' => 1, 'title' => 'Benefit Processing', 'amount' => null, 'status' => 'pending', 'transactionId' => null, 'releaseDate' => null, 'remarks' => null, 'is_financial' => false]
                ];
            }

            Beneficiary::updateOrCreate(
                [
                    'user_id' => $application->user_id,
                    'scheme_id' => $application->scheme_id,
                ],
                [
                    'beneficiary_id' => $beneficiaryId,
                    'scheme_application_id' => $application->_id,
                    'approval_date' => now(),
                    'benefit_status' => 'pending',
                    'benefits_received' => [],
                    'total_benefit_amount' => $totalAmount,
                    'installments' => $installments,
                    'transaction_history' => [],
                    'risk_level' => 'low',
                    'eligibility_verified' => false
                ]
            );

            try {
                // Eager load farmer to ensure email is available
                $application->load('farmer', 'scheme');
                
                // Generate PDF
                $pdf = Pdf::loadView('pdf.approval_letter', ['application' => $application]);
                $pdfContent = $pdf->output();

                // Send Email to Farmer
                if ($application->farmer && $application->farmer->email) {
                    Mail::to($application->farmer->email)->send(new SchemeApprovalMail($application, $pdfContent));
                }
            } catch (\Exception $e) {
                // Log the error but don't fail the approval process
                \Log::error('Failed to send scheme approval email: ' . $e->getMessage());
            }
        }

        // Prepare custom notification message based on status
        $message = "Your application for scheme has been updated to {$newStatus}.";
        if ($newStatus === 'approved') {
            $message = "Congratulations! Your application has been approved and you are now registered as a beneficiary.";
        } else if ($newStatus === 'rejected') {
            $message = "Your application has been rejected. Reason: " . $request->rejection_reason;
        } else if ($newStatus === 'need_changes') {
            $message = "Your application requires changes before approval: " . $remarks;
        } else if ($newStatus === 'under_review') {
            $message = "Your application is currently under verification.";
        }

        Notification::create([
            'user_id' => $application->user_id,
            'title' => "Scheme Application Updated",
            'message' => $message,
            'type' => 'scheme_update',
            'read' => false
        ]);

        \App\Models\ActivityLog::create([
            'user_id' => $request->user()->id ?? 'system',
            'user_type' => 'Admin',
            'action' => "Updated scheme application '" . ($application->scheme->title ?? 'Unknown') . "' status to {$newStatus}",
            'module' => 'Scheme',
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent()
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Scheme application updated successfully',
            'data' => $application
        ]);
    }
}

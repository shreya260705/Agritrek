<?php

namespace App\Http\Controllers;

use App\Models\Beneficiary;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class BeneficiaryController extends Controller
{
    public function index(Request $request)
    {
        $status = $request->query('status');
        
        $query = Beneficiary::with(['farmer', 'scheme', 'application']);
        
        if ($status) {
            $query->where('benefit_status', $status);
        }

        $beneficiaries = $query->latest()->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $beneficiaries
        ]);
    }

    public function myBenefits(Request $request)
    {
        $beneficiaries = Beneficiary::with(['scheme', 'application'])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $beneficiaries
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'action' => 'required|string', // verify, disburse, fail, hold
            'installmentNo' => 'nullable|integer',
            'remarks' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $beneficiary = Beneficiary::find($id);
        if (!$beneficiary) {
            return response()->json(['success' => false, 'message' => 'Beneficiary not found'], 404);
        }

        $action = $request->action;
        $remarks = $request->remarks;

        if ($action === 'verify') {
            $beneficiary->eligibility_verified = true;
            $beneficiary->benefit_status = 'processing';
            $beneficiary->save();
        } elseif ($action === 'hold') {
            $beneficiary->benefit_status = 'on_hold';
            $beneficiary->remarks = $remarks;
            $beneficiary->save();
        } elseif ($action === 'resume') {
            $beneficiary->benefit_status = 'processing';
            $beneficiary->remarks = 'Hold lifted by admin.';
            $beneficiary->restore_requested = false;
            $beneficiary->save();
        } elseif ($action === 'fail') {
            $beneficiary->benefit_status = 'failed';
            $beneficiary->remarks = $remarks;
            $beneficiary->save();
        } elseif ($action === 'admin_restore') {
            $beneficiary->benefit_status = 'processing';
            $beneficiary->remarks = 'Failed status overridden and restored by admin.';
            $beneficiary->restore_requested = false;
            $beneficiary->save();
        } elseif ($action === 'disburse') {
            if (!$beneficiary->eligibility_verified) {
                return response()->json(['success' => false, 'message' => 'Eligibility not verified yet.'], 400);
            }
            $instNo = $request->installmentNo;
            $installments = $beneficiary->installments ?? [];
            $txHistory = $beneficiary->transaction_history ?? [];
            
            $allCompleted = true;
            foreach ($installments as &$inst) {
                if ($inst['installmentNo'] == $instNo) {
                    $inst['status'] = 'disbursed';
                    $inst['releaseDate'] = now()->toDateTimeString();
                    $inst['transactionId'] = 'TXN-' . strtoupper(uniqid());
                    $inst['remarks'] = $remarks;
                    
                    $txHistory[] = [
                        'transactionId' => $inst['transactionId'],
                        'amount' => $inst['amount'],
                        'date' => $inst['releaseDate'],
                        'status' => 'disbursed',
                        'remarks' => $remarks
                    ];
                }
                if ($inst['status'] !== 'disbursed') {
                    $allCompleted = false;
                }
            }

            $beneficiary->installments = $installments;
            $beneficiary->transaction_history = $txHistory;
            $beneficiary->benefit_status = $allCompleted ? 'completed' : 'disbursed';
            if (!$beneficiary->distribution_date) {
                $beneficiary->distribution_date = now();
            }
            $beneficiary->save();

            // Notification
            \App\Models\Notification::create([
                'user_id' => $beneficiary->user_id,
                'title' => "Installment {$instNo} Disbursed",
                'message' => "An amount of ₹2000 has been credited to your account.",
                'type' => 'benefit_update',
                'read' => false
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Beneficiary updated successfully',
            'data' => $beneficiary
        ]);
    }

    public function analytics()
    {
        $data = \Illuminate\Support\Facades\Cache::remember('beneficiary_analytics', 300, function() {
            $totalBeneficiaries = Beneficiary::count();
            $totalAmount = Beneficiary::sum('total_benefit_amount');
            
            $pending = Beneficiary::where('benefit_status', 'pending')->count();
            $failed = Beneficiary::where('benefit_status', 'failed')->count();
            $completed = Beneficiary::where('benefit_status', 'completed')->count();

            // calc exact distributed amount
            $distributedAmount = 0;
            // Since this runs only once every 5 minutes, we can use chunking to prevent memory exhaustion
            Beneficiary::chunk(1000, function ($bens) use (&$distributedAmount) {
                foreach($bens as $ben) {
                    if ($ben->installments) {
                        foreach($ben->installments as $inst) {
                            if (($inst['status'] === 'disbursed' || $inst['status'] === 'completed') && isset($inst['amount'])) {
                                $distributedAmount += (float)$inst['amount'];
                            }
                        }
                    }
                }
            });

            return [
                'totalBeneficiaries' => $totalBeneficiaries,
                'totalAmount' => $totalAmount,
                'distributedAmount' => $distributedAmount,
                'pendingPayments' => $pending,
                'failedTransactions' => $failed,
                'completedBeneficiaries' => $completed
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $data
        ]);
    }

    public function requestRestore(Request $request, $id)
    {
        $beneficiary = Beneficiary::where('user_id', $request->user()->id)->find($id);
        if (!$beneficiary) {
            return response()->json(['success' => false, 'message' => 'Beneficiary not found'], 404);
        }

        if ($beneficiary->benefit_status !== 'failed') {
            return response()->json(['success' => false, 'message' => 'Only failed accounts can request restoration.'], 400);
        }

        $beneficiary->restore_requested = true;
        $beneficiary->save();

        return response()->json([
            'success' => true,
            'message' => 'Restoration request submitted successfully.',
            'data' => $beneficiary
        ]);
    }
}

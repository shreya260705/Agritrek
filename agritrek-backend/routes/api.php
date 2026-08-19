<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AdminAuthController;
use App\Http\Controllers\SuperAdminPortalController;
use App\Http\Controllers\SuperAdminAdminController;

use App\Http\Controllers\OAuthController;
use App\Http\Controllers\LandController;
use App\Http\Controllers\FarmerProfileController;
use App\Http\Controllers\SchemeController;

// Public Routes
Route::post('/admin/register', [AdminAuthController::class, 'createAdmin']);

Route::get('/test-notifications', function() {
    return \App\Models\Notification::latest()->get();
});

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/lands/detect-boundary', [LandController::class, 'detectBoundary']);
Route::post('/contact', [\App\Http\Controllers\ContactController::class, 'send']);

// Advanced Auth Routes
Route::post('/verify-email', [AuthController::class, 'verifyEmail']);
Route::post('/resend-verification', [AuthController::class, 'resendVerification']);
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::get('/validate-reset-token', [AuthController::class, 'validateResetToken']);
Route::post('/reset-password', [AuthController::class, 'resetPassword']);

// Google OAuth Routes
Route::get('/auth/google', [OAuthController::class, 'redirectToGoogle']);
Route::get('/auth/google/callback', [OAuthController::class, 'handleGoogleCallback']);

// Protected Routes
Route::middleware('auth:sanctum')->group(function () {

    Route::get('/user/profile', [AuthController::class, 'profile']);

    // Farmer Routes
    Route::middleware('role:farmer')->group(function () {

        // Farmer Profile Management
        Route::get('/farmer/profile', [FarmerProfileController::class, 'show']);
        Route::post('/farmer/profile', [FarmerProfileController::class, 'update']);

        // Land Management
        Route::get('/lands', [LandController::class, 'index']);
        Route::post('/lands', [LandController::class, 'store']);
        Route::get('/lands/{id}', [LandController::class, 'show']);
        Route::put('/lands/{id}', [LandController::class, 'update']);
        Route::post('/lands/{id}/documents', [LandController::class, 'uploadDocument']);
        Route::delete('/lands/{id}', [LandController::class, 'destroy']);
        Route::get('/farmer/gis-data', [LandController::class, 'gisData']);
        Route::get('/farmer/lands/{id}/insights', [LandController::class, 'getInsights']);

        // Beneficiary
        Route::get('/farmer/benefits', [\App\Http\Controllers\BeneficiaryController::class, 'myBenefits']);
        Route::post('/farmer/benefits/{id}/request-restore', [\App\Http\Controllers\BeneficiaryController::class, 'requestRestore']);

        // Drone Analysis
        Route::post('/drone-analysis/upload', [\App\Http\Controllers\DroneAnalysisController::class, 'uploadAndAnalyze']);
        Route::get('/drone-analysis/{id}', [\App\Http\Controllers\DroneAnalysisController::class, 'show']);

        // AgriBot
        Route::post('/bot/chat', [\App\Http\Controllers\AgriBotController::class, 'chat']);

        // Schemes & Documents
        Route::get('/schemes', [SchemeController::class, 'index']);
        Route::get('/schemes/recommended', [SchemeController::class, 'recommended']);
        Route::get('/schemes/{id}', [SchemeController::class, 'show']);
        Route::post('/schemes/apply', [SchemeController::class, 'apply']);
        Route::post('/schemes/applications/{id}/resubmit', [SchemeController::class, 'resubmitApplication']);
        Route::get('/schemes/applications/{id}/download-letter', [SchemeController::class, 'downloadApprovalLetter']);
        Route::get('/farmer/applications', [SchemeController::class, 'myApplications']);
        Route::post('/upload-document', [SchemeController::class, 'uploadDocument']);
        Route::post('/lands/{id}/upload-requested-document', [LandController::class, 'uploadRequestedDocument']);
    });

    // Unified Admin Routes
    Route::middleware('role:admin,super_admin')->group(function () {
        Route::get('/superadmin/dashboard', [SuperAdminPortalController::class, 'dashboardStats']);
        Route::get('/superadmin/drone-data', [SuperAdminPortalController::class, 'droneData']);
        Route::get('/superadmin/analytics-lands', [SuperAdminPortalController::class, 'analyticsLands']);
        Route::get('/superadmin/analytics-data', [SuperAdminPortalController::class, 'clusterAnalyticsData']);
        Route::get('/superadmin/farmers', [SuperAdminPortalController::class, 'getFarmers']);
        Route::put('/superadmin/farmers/{id}/status', [SuperAdminPortalController::class, 'updateFarmerStatus']);
        Route::put('/superadmin/lands/{id}/status', [SuperAdminPortalController::class, 'updateLandStatus']);
        Route::get('/superadmin/activity-logs', [SuperAdminPortalController::class, 'getActivityLogs']);

        // Fraud Detection System
        Route::get('/superadmin/fraud-alerts', [\App\Http\Controllers\FraudDetectionController::class, 'index']);
        Route::put('/superadmin/fraud-alerts/{id}/status', [\App\Http\Controllers\FraudDetectionController::class, 'updateStatus']);
        Route::post('/superadmin/fraud-alerts/generate-report', [\App\Http\Controllers\FraudDetectionController::class, 'generateThreatReport']);

        // Land Verification Workflow
        Route::get('/admin/land-verifications', [\App\Http\Controllers\LandVerificationController::class, 'index']);
        Route::get('/admin/land-verifications/{id}', [\App\Http\Controllers\LandVerificationController::class, 'show']);
        Route::put('/admin/land-verifications/{id}/status', [\App\Http\Controllers\LandVerificationController::class, 'updateStatus']);
        Route::post('/admin/land-verifications/{id}/request-documents', [\App\Http\Controllers\LandVerificationController::class, 'requestDocuments']);

        // Scheme Application Workflow
        Route::get('/admin/scheme-applications', [\App\Http\Controllers\SchemeManagementController::class, 'index']);
        Route::get('/admin/scheme-applications/{id}', [\App\Http\Controllers\SchemeManagementController::class, 'show']);
        Route::put('/admin/scheme-applications/{id}/status', [\App\Http\Controllers\SchemeManagementController::class, 'updateStatus']);

        Route::get('/admin/schemes', [\App\Http\Controllers\SchemeController::class, 'adminIndex']);
        Route::post('/admin/schemes', [\App\Http\Controllers\SchemeController::class, 'store']);
        Route::put('/admin/schemes/{id}', [\App\Http\Controllers\SchemeController::class, 'update']);
        Route::delete('/admin/schemes/{id}', [\App\Http\Controllers\SchemeController::class, 'destroy']);

        // Beneficiary Management Workflow
        Route::get('/admin/beneficiaries/analytics', [\App\Http\Controllers\BeneficiaryController::class, 'analytics']);
        Route::get('/admin/beneficiaries', [\App\Http\Controllers\BeneficiaryController::class, 'index']);
        Route::put('/admin/beneficiaries/{id}/status', [\App\Http\Controllers\BeneficiaryController::class, 'updateStatus']);

        // Notification Center Broadcasts
        Route::post('/admin/notifications/broadcast', [\App\Http\Controllers\NotificationController::class, 'broadcast']);
        Route::get('/admin/notifications/broadcasts', [\App\Http\Controllers\NotificationController::class, 'getBroadcasts']);
    });

    // Common Protected Routes
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/notifications', [\App\Http\Controllers\NotificationController::class, 'index']);
    Route::put('/notifications/{id}/read', [\App\Http\Controllers\NotificationController::class, 'markAsRead']);
    Route::post('/admin/logout', [AdminAuthController::class, 'logout']);
});

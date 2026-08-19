<?php

namespace App\Services;

use App\Models\FraudAlert;
use App\Models\User;
use App\Models\Admin;
use App\Models\Land;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class FraudDetectionService
{
    /**
     * Analyze failed login attempts and flag abnormal patterns.
     */
    public function analyzeFailedLogin($identifier, $ip)
    {
        $cacheKey = "failed_login_attempts:{$identifier}";
        $attempts = Cache::get($cacheKey, 0) + 1;
        
        Cache::put($cacheKey, $attempts, now()->addMinutes(30));

        if ($attempts >= 5) {
            $this->createAlert(
                'Abnormal Login Pattern',
                'Medium',
                [
                    'identifier' => $identifier,
                    'ip_address' => $ip,
                    'attempts' => $attempts,
                    'message' => 'Multiple failed login attempts from this IP address.'
                ],
                $identifier
            );
        }
    }

    /**
     * Clear failed login attempts after a successful login.
     */
    public function clearFailedLogin($identifier)
    {
        Cache::forget("failed_login_attempts:{$identifier}");
    }

    /**
     * Analyze a new land submission for duplicates or suspicious size.
     */
    public function analyzeLandSubmission(Land $land)
    {
        // 1. Check for Duplicate Coordinates
        if ($land->coordinates) {
            $duplicate = Land::where('coordinates', $land->coordinates)
                ->where('_id', '!=', $land->id)
                ->first();

            if ($duplicate) {
                $this->createAlert(
                    'Duplicate Application',
                    'Critical',
                    [
                        'land_id' => (string) $land->id,
                        'duplicate_of_land_id' => (string) $duplicate->id,
                        'coordinates' => $land->coordinates,
                        'message' => 'Exact duplicate coordinates found in the system.'
                    ],
                    $land->farmer_id
                );
            }
        }

        // 2. Check for abnormally large land areas (e.g. > 100 acres)
        if ($land->area && floatval($land->area) > 100) {
            $this->createAlert(
                'Suspicious Land Record',
                'High',
                [
                    'land_id' => (string) $land->id,
                    'area' => $land->area,
                    'message' => 'Unusually large land area reported for a single registration.'
                ],
                $land->farmer_id
            );
        }
        
        // 3. Rapid submissions (rate limiting check)
        $cacheKey = "land_submissions:{$land->farmer_id}";
        $submissions = Cache::get($cacheKey, 0) + 1;
        Cache::put($cacheKey, $submissions, now()->addHours(1));

        if ($submissions >= 5) {
            $this->createAlert(
                'Suspicious Activity',
                'High',
                [
                    'farmer_id' => $land->farmer_id,
                    'submissions_in_last_hour' => $submissions,
                    'message' => 'Farmer submitted an unusually high number of land applications within an hour.'
                ],
                $land->farmer_id
            );
        }
    }

    /**
     * Analyzes a document upload for fraud markers (like fake PDF metadata or rapid uploads).
     */
    public function analyzeDocumentUpload($userId, $documentType, $fileSize)
    {
        // Example check: Rapid document uploads
        $cacheKey = "doc_uploads:{$userId}";
        $uploads = Cache::get($cacheKey, 0) + 1;
        Cache::put($cacheKey, $uploads, now()->addMinutes(10));

        if ($uploads >= 10) {
            $this->createAlert(
                'Fake Document Upload',
                'High',
                [
                    'user_id' => $userId,
                    'document_type' => $documentType,
                    'uploads_in_10_mins' => $uploads,
                    'message' => 'Rapid, automated document upload pattern detected.'
                ],
                $userId
            );
        }
    }

    /**
     * Create a new Fraud Alert record.
     */
    protected function createAlert($type, $severity, $details, $relatedUser = null)
    {
        // Prevent duplicate alerts of the same type for the same user within 24 hours
        $recentAlert = FraudAlert::where('alert_type', $type)
            ->where('related_user_id', $relatedUser)
            ->where('status', 'open')
            ->where('created_at', '>=', now()->subDay())
            ->first();

        if (!$recentAlert) {
            FraudAlert::create([
                'alert_type' => $type,
                'severity' => $severity,
                'details' => $details,
                'related_user_id' => $relatedUser,
                'status' => 'Open',
                'resolved_by' => null
            ]);
        }
    }
}

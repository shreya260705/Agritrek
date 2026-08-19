<!DOCTYPE html>
<html>
<head>
    <title>Approval Letter - {{ $application->reference_number }}</title>
    <style>
        body { font-family: 'Helvetica', 'Arial', sans-serif; padding: 30px; line-height: 1.6; color: #333; }
        .header { text-align: center; border-bottom: 2px solid #003824; padding-bottom: 20px; margin-bottom: 30px; }
        .header h1 { color: #003824; margin: 0; font-size: 28px; }
        .header p { margin: 5px 0 0 0; font-size: 14px; color: #666; }
        .content { margin-top: 20px; }
        .details-table { width: 100%; border-collapse: collapse; margin-top: 20px; margin-bottom: 30px; }
        .details-table th, .details-table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        .details-table th { background-color: #f9f9f9; color: #555; width: 40%; }
        .footer { margin-top: 50px; text-align: left; border-top: 1px solid #eee; padding-top: 20px; font-size: 12px; color: #888; }
        .seal { text-align: right; margin-top: 40px; }
        .seal-text { font-weight: bold; color: #003824; }
    </style>
</head>
<body>
    <div class="header">
        <h1>AGRI-TREK SCHEME APPROVAL</h1>
        <p>Official Notification of Scheme Enrollment</p>
    </div>

    <div class="content">
        <p><strong>Date:</strong> {{ \Carbon\Carbon::now()->format('F d, Y') }}</p>
        <p><strong>To:</strong> {{ $application->farmer->name ?? 'Farmer' }}</p>
        
        <p>This document serves as the official confirmation that your application for the agricultural scheme has been thoroughly reviewed and <strong>APPROVED</strong> by the Agri-Trek administrative authority.</p>

        <table class="details-table">
            <tr>
                <th>Application Reference Number</th>
                <td><strong>{{ $application->reference_number }}</strong></td>
            </tr>
            <tr>
                <th>Scheme Title</th>
                <td>{{ $application->scheme->title ?? 'N/A' }}</td>
            </tr>
            <tr>
                <th>Farmer ID</th>
                <td>{{ $application->user_id }}</td>
            </tr>
            @if($application->land_id)
            <tr>
                <th>Land Reference ID</th>
                <td>{{ $application->land_id }}</td>
            </tr>
            @endif
            <tr>
                <th>Status</th>
                <td style="color: green; font-weight: bold;">APPROVED & ENROLLED</td>
            </tr>
            <tr>
                <th>Approval Date</th>
                <td>{{ \Carbon\Carbon::now()->format('F d, Y H:i A') }}</td>
            </tr>
        </table>

        <p>You are now officially enrolled as a beneficiary. The respective benefits outlined under this scheme will be disbursed or provided to you according to the standard operational procedures of the department.</p>

        <div class="seal">
            <p>Authorized by,</p>
            <p class="seal-text">Agri-Trek Governance Authority</p>
            <p>Digital Signature / System Generated</p>
        </div>
    </div>

    <div class="footer">
        <p>Disclaimer: This is a system-generated document and does not require a physical signature. It is valid for all official purposes regarding your enrollment in the specified scheme. For any queries, please reference the Application ID in all correspondence.</p>
    </div>
</body>
</html>

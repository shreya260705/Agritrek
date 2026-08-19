<!DOCTYPE html>
<html>
<head>
    <title>Scheme Approval Notice</title>
    <style>
        body { font-family: sans-serif; line-height: 1.6; color: #333; }
        .container { padding: 20px; border: 1px solid #ddd; border-radius: 8px; max-width: 600px; margin: auto; }
        .header { background-color: #003824; color: white; padding: 15px; border-radius: 8px 8px 0 0; text-align: center; }
        .content { padding: 20px; }
        .footer { text-align: center; font-size: 0.8em; color: #888; margin-top: 20px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2>Agri-Trek Scheme Approval</h2>
        </div>
        <div class="content">
            <p>Dear {{ $application->farmer->name ?? 'Farmer' }},</p>
            <p>Congratulations! We are pleased to inform you that your application for the <strong>{{ $application->scheme->title ?? 'Agricultural Scheme' }}</strong> has been formally approved.</p>
            <p><strong>Application Reference Number:</strong> {{ $application->reference_number }}</p>
            <p>A formal copy of your Approval Letter is attached to this email as a PDF. Please keep it for your records. You are now officially enrolled as a beneficiary under this scheme.</p>
            <p>You can track your benefits directly from your Farmer Dashboard on the Agri-Trek portal.</p>
            <br>
            <p>Sincerely,</p>
            <p>The Agri-Trek Administration Team</p>
        </div>
        <div class="footer">
            <p>This is an automated message. Please do not reply directly to this email.</p>
        </div>
    </div>
</body>
</html>

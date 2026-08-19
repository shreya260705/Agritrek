<!DOCTYPE html>
<html>
<head>
    <title>Scheme Application Received</title>
</head>
<body style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
    <div style="max-width: 600px; margin: 0 auto; border: 1px solid #ddd; padding: 20px; border-radius: 8px;">
        <h2 style="color: #2e7d32;">Agri-Trek Scheme Application</h2>
        <p>Dear {{ $farmerName }},</p>
        <p>We have successfully received your application for the following scheme:</p>
        <p><strong>{{ $schemeTitle }}</strong></p>
        
        <div style="background: #f9f9f9; padding: 15px; border-left: 4px solid #4caf50; margin: 20px 0;">
            <h3 style="margin-top: 0;">Application Reference Number</h3>
            <p style="font-size: 18px; font-weight: bold; margin-bottom: 0;">{{ $referenceNumber }}</p>
        </div>

        <p>Our Admin team will review your application and documents shortly. You can track your application status from your Agri-Trek dashboard.</p>
        
        <p>Thank you for using Agri-Trek!</p>
        <p>Best Regards,<br/><strong>Agri-Trek Governance Team</strong></p>
    </div>
</body>
</html>

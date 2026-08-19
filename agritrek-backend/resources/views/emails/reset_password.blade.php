<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reset Your Agri-Trek Password</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f4f4f5; padding: 0; margin: 0; color: #18181b;">
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f4f4f5; padding: 40px 20px;">
        <tr>
            <td align="center">
                <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 500px; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);">
                    <!-- Header -->
                    <tr>
                        <td align="center" style="padding: 30px 40px; background-color: #f8fafc; border-bottom: 1px solid #e2e8f0;">
                            <h1 style="margin: 0; color: #10b981; font-size: 24px; font-weight: 900; letter-spacing: -0.5px;">Agri-Trek</h1>
                        </td>
                    </tr>
                    
                    <!-- Body -->
                    <tr>
                        <td style="padding: 40px;">
                            <h2 style="margin: 0 0 20px 0; color: #09090b; font-size: 20px; font-weight: 600;">Reset Your Password</h2>
                            
                            <p style="margin: 0 0 24px 0; color: #52525b; font-size: 15px; line-height: 24px;">
                                We received a request to reset the password for your Agri-Trek account. Click the button below to securely set up a new password.
                            </p>
                            
                            <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 24px;">
                                <tr>
                                    <td align="center">
                                        <a href="{{ env('FRONTEND_URL', 'http://localhost:5173') }}/reset-password?email={{ urlencode($email) }}&token={{ urlencode($otp) }}" style="display: inline-block; background-color: #10b981; color: #ffffff; padding: 14px 32px; font-size: 16px; font-weight: 600; text-decoration: none; border-radius: 8px; text-align: center;">
                                            Reset Your Password
                                        </a>
                                    </td>
                                </tr>
                            </table>
                            
                            <p style="margin: 0 0 20px 0; color: #52525b; font-size: 15px; line-height: 24px;">
                                If the button doesn't work, copy and paste the following link into your browser:
                            </p>
                            <div style="background-color: #f4f4f5; padding: 12px; border-radius: 6px; word-break: break-all; margin-bottom: 24px;">
                                <a href="{{ env('FRONTEND_URL', 'http://localhost:5173') }}/reset-password?email={{ urlencode($email) }}&token={{ urlencode($otp) }}" style="color: #10b981; font-size: 13px; text-decoration: none;">
                                    {{ env('FRONTEND_URL', 'http://localhost:5173') }}/reset-password?email={{ urlencode($email) }}&token={{ urlencode($otp) }}
                                </a>
                            </div>

                            <p style="margin: 0; color: #71717a; font-size: 13px; line-height: 20px;">
                                <strong>Security Notice:</strong> This secure link will expire in exactly 10 minutes. It can only be used once. If you did not request a password reset, please ignore this email or contact support if you have concerns.
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td align="center" style="padding: 24px 40px; background-color: #fafafa; border-top: 1px solid #f4f4f5;">
                            <p style="margin: 0; color: #a1a1aa; font-size: 12px;">
                                &copy; {{ date('Y') }} Agri-Trek. All rights reserved.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>

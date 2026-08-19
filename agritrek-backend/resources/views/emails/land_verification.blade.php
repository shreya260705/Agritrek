<!DOCTYPE html>
<html>
<head>
    <title>Agri-Trek Land Verification</title>
</head>
<body>
    <h2>Land Verification Update</h2>
    <p>Your land application for <strong>{{ $landTitle }}</strong> has an update.</p>
    
    <p>Status: 
        @if($status === 'approved')
            <strong style="color: green;">Approved</strong>
        @elseif($status === 'rejected')
            <strong style="color: red;">Rejected</strong>
        @elseif($status === 'document_request')
            <strong style="color: orange;">Action Required: Additional Documents Requested</strong>
        @else
            <strong>{{ $status }}</strong>
        @endif
    </p>

    @if(!empty($remarks))
        <p><strong>Admin Remarks:</strong><br>
        {{ $remarks }}</p>
    @endif

    <p>Please log in to your Agri-Trek dashboard for more details.</p>

    <br>
    <p>Thanks,<br>
    Agri-Trek Governance Team</p>
</body>
</html>

<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Exception;

class ContactController extends Controller
{
    /**
     * Handle the contact form submission.
     */
    public function send(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'farmerId' => 'nullable|string|max:255',
            'message' => 'required|string|max:5000',
        ]);

        $name = $request->input('name');
        $email = $request->input('email');
        $farmerId = $request->input('farmerId') ?: 'Not provided';
        $messageContent = $request->input('message');

        $emailBody = "You have received a new contact message from Agri-Trek Landing Page:\n\n" .
                     "Name: {$name}\n" .
                     "Email: {$email}\n" .
                     "Farmer ID: {$farmerId}\n\n" .
                     "Message:\n{$messageContent}\n";

        try {
            Mail::raw($emailBody, function ($message) use ($name, $email) {
                $message->to('shreyatpathi2005@gmail.com')
                        ->subject("New Contact Message from {$name} - Agri-Trek")
                        ->replyTo($email, $name);
            });

            return response()->json([
                'success' => true,
                'message' => 'Your message has been sent successfully. We will get back to you shortly!'
            ]);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to send message: ' . $e->getMessage()
            ], 500);
        }
    }
}

<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class LandVerificationMail extends Mailable
{
    use Queueable, SerializesModels;

    public $land;
    public $type;
    public $remarks;

    /**
     * Create a new message instance.
     */
    public function __construct($land, $type, $remarks = '')
    {
        $this->land = $land;
        $this->type = $type;
        $this->remarks = $remarks;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        $subject = 'Agri-Trek: Land Verification Update';
        if ($this->type === 'approved') {
            $subject = 'Agri-Trek: Land Approved!';
        } elseif ($this->type === 'rejected') {
            $subject = 'Agri-Trek: Land Application Rejected';
        } elseif ($this->type === 'document_request') {
            $subject = 'Agri-Trek: Additional Documents Required';
        }

        return new Envelope(
            subject: $subject,
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        // For simplicity, returning raw text or simple view.
        // In a real app we would map this to markdown views.
        return new Content(
            view: 'emails.land_verification', // We'll create this minimal view
            with: [
                'landTitle' => $this->land->title,
                'status' => $this->type,
                'remarks' => $this->remarks,
            ],
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}

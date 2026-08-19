<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class SchemeApplicationMail extends Mailable
{
    use Queueable, SerializesModels;

    public $farmerName;
    public $schemeTitle;
    public $referenceNumber;

    /**
     * Create a new message instance.
     *
     * @return void
     */
    public function __construct($farmerName, $schemeTitle, $referenceNumber)
    {
        $this->farmerName = $farmerName;
        $this->schemeTitle = $schemeTitle;
        $this->referenceNumber = $referenceNumber;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        return $this->subject('Scheme Application Confirmation - AgriTrek')
                    ->view('emails.scheme_application');
    }
}

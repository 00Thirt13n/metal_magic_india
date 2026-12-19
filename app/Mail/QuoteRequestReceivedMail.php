<?php

namespace App\Mail;

use App\Models\QuoteRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class QuoteRequestReceivedMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(public QuoteRequest $quote)
    {
        $this->quote->loadMissing(['productModel', 'productFinish']);
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Metal Magic Quote {$this->quote->reference_code} · {$this->quote->productModel->name}",
        );
    }

    public function content(): Content
    {
        return new Content(
            text: 'emails.quote-received-text',
        );
    }
}

<?php

namespace App\Http\Requests;

use App\Models\QuoteRequest;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreQuoteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $rawPhone = (string) $this->input('phone', '');
        $digitsOnly = preg_replace('/\D+/', '', $rawPhone) ?? '';
        if (strlen($digitsOnly) === 12 && str_starts_with($digitsOnly, '91')) {
            $digitsOnly = substr($digitsOnly, 2);
        } elseif (strlen($digitsOnly) === 11 && str_starts_with($digitsOnly, '0')) {
            $digitsOnly = substr($digitsOnly, 1);
        }

        $this->merge([
            'phone_normalized' => $digitsOnly,
            'pincode' => trim((string) $this->input('pincode', '')),
            'customer_name' => trim((string) $this->input('customer_name', '')),
            'city' => trim((string) $this->input('city', '')),
            'email' => $this->filled('email') ? trim((string) $this->input('email')) : null,
            'notes' => $this->filled('notes') ? trim((string) $this->input('notes')) : null,
        ]);
    }

    public function rules(): array
    {
        return [
            'website_url' => ['nullable', 'max:0'], // Honeypot must remain empty
            'product_model_id' => ['required', 'integer', 'exists:product_models,id'],
            'product_finish_id' => ['required', 'integer', 'exists:product_finishes,id'],
            'quantity' => ['required', 'integer', 'min:1', 'max:500'],
            'buyer_type' => ['required', Rule::in(QuoteRequest::BUYER_TYPES)],
            'wall_type' => ['required', Rule::in(QuoteRequest::WALL_TYPES)],
            'customer_name' => ['required', 'string', 'min:2', 'max:120'],
            'phone' => ['required', 'string', 'max:20'],
            'phone_normalized' => ['required', 'regex:/^[6-9]\d{9}$/'],
            'email' => ['nullable', 'email:rfc', 'max:160'],
            'city' => ['required', 'string', 'min:2', 'max:80'],
            'pincode' => ['required', 'regex:/^[1-9][0-9]{5}$/'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'utm_source' => ['nullable', 'string', 'max:120'],
            'bag_items' => ['nullable', 'array', 'max:20'],
            'bag_items.*.product_model_id' => ['required_with:bag_items', 'integer', 'exists:product_models,id'],
            'bag_items.*.product_finish_id' => ['required_with:bag_items', 'integer', 'exists:product_finishes,id'],
            'bag_items.*.quantity' => ['required_with:bag_items', 'integer', 'min:1', 'max:500'],
            'bag_items.*.wall_type' => ['nullable', Rule::in(QuoteRequest::WALL_TYPES)],
        ];
    }

    public function messages(): array
    {
        return [
            'website_url.max' => 'Spam validation failed.',
            'phone_normalized.regex' => 'Enter a valid 10-digit Indian mobile or WhatsApp number.',
            'pincode.regex' => 'Enter a valid 6-digit Indian pincode.',
        ];
    }
}

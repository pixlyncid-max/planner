<?php

namespace App\Features\Admin\Tokens\Requests;

use App\Enums\BillingCycle;
use App\Enums\PaymentMethod;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTokensRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'plan_id' => ['required', 'integer', Rule::exists('plans', 'id')],
            'billing_cycle' => ['required', Rule::enum(BillingCycle::class)],
            'quantity' => ['required', 'integer', 'min:1', 'max:24'],
            'extra_member_packs' => ['nullable', 'integer', 'min:0', 'max:20'],
            'token_count' => ['required', 'integer', 'min:1', 'max:100'],
            'label' => ['nullable', 'string', 'max:120'],
            'valid_until' => ['nullable', 'date', 'after_or_equal:today'],
            'record_payment' => ['nullable', 'boolean'],
            'coupon_code' => ['nullable', 'string', 'max:40'],
            'payment_method' => ['required_if:record_payment,true,1', 'nullable', Rule::enum(PaymentMethod::class)],
            'paid_at' => ['nullable', 'date'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'token_count.min' => 'Minimal 1 token.',
            'token_count.max' => 'Maksimal 100 token sekaligus.',
            'valid_until.after_or_equal' => 'Tanggal berlaku tidak boleh di masa lalu.',
        ];
    }
}

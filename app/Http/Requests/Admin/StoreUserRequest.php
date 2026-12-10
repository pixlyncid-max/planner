<?php

namespace App\Http\Requests\Admin;

use App\Enums\BillingCycle;
use App\Enums\PaymentMethod;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreUserRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')],
            'password' => ['required', 'string', 'min:8'],
            'plan_id' => ['nullable', 'integer', 'exists:plans,id'],
            'billing_cycle' => ['nullable', Rule::enum(BillingCycle::class)],
            'subscription_plan' => ['nullable', Rule::enum(BillingCycle::class)],
            'starts_on' => ['nullable', 'date'],
            'expires_on' => ['nullable', 'date'],
            'subscription_ends_at' => ['nullable', 'date'],
            'extra_member_packs' => ['nullable', 'integer', 'min:0', 'max:50'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['required', 'boolean'],
            'record_payment' => ['nullable', 'boolean'],
            'payment_method' => ['nullable', Rule::enum(PaymentMethod::class)],
            'paid_at' => ['nullable', 'date'],
            'payment_note' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Masukkan nama pelanggan.',
            'email.required' => 'Masukkan alamat email.',
            'email.email' => 'Format email tidak valid.',
            'email.unique' => 'Email sudah terdaftar.',
            'password.required' => 'Masukkan kata sandi awal.',
            'password.min' => 'Kata sandi minimal 8 karakter.',
            'plan_id.exists' => 'Paket tidak ditemukan.',
        ];
    }
}

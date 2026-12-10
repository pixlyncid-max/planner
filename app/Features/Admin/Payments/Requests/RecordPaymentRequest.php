<?php

namespace App\Features\Admin\Payments\Requests;

use App\Enums\BillingCycle;
use App\Enums\PaymentMethod;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RecordPaymentRequest extends FormRequest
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
            'plan_id' => ['required', 'integer', 'exists:plans,id'],
            'billing_cycle' => ['required', Rule::enum(BillingCycle::class)],
            'quantity' => ['required', 'integer', 'min:1', 'max:36'],
            'extra_member_packs' => ['nullable', 'integer', 'min:0', 'max:50'],
            'method' => ['required', Rule::enum(PaymentMethod::class)],
            'paid_at' => ['required', 'date'],
            'note' => [
                'nullable',
                'string',
                'max:255',
                Rule::requiredIf((bool) $this->boolean('is_complimentary')),
            ],
            'is_complimentary' => ['nullable', 'boolean'],
            'coupon_code' => ['nullable', 'string', 'max:40'],
            'proof' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'plan_id.required' => 'Pilih paket langganan.',
            'plan_id.exists' => 'Paket tidak ditemukan.',
            'billing_cycle.required' => 'Pilih siklus tagihan.',
            'quantity.required' => 'Masukkan jumlah periode.',
            'quantity.min' => 'Jumlah periode minimal 1.',
            'method.required' => 'Pilih metode pembayaran.',
            'paid_at.required' => 'Pilih tanggal bayar.',
            'note.required' => 'Alasan perpanjangan gratis wajib diisi.',
            'proof.mimes' => 'Bukti bayar harus berupa gambar (JPG, PNG, WEBP) atau PDF.',
            'proof.max' => 'Ukuran bukti bayar maksimal 5 MB.',
        ];
    }
}

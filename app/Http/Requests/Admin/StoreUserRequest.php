<?php

namespace App\Http\Requests\Admin;

use App\Enums\SubscriptionPlan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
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
            'subscription_plan' => ['required', Rule::enum(SubscriptionPlan::class)],
            'subscription_ends_at' => ['required', 'date'],
            'is_active' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Masukkan nama pengguna.',
            'email.required' => 'Masukkan alamat email.',
            'email.email' => 'Format email tidak valid.',
            'email.unique' => 'Email sudah terdaftar.',
            'password.required' => 'Masukkan kata sandi.',
            'password.min' => 'Kata sandi minimal 8 karakter.',
            'subscription_plan.required' => 'Pilih paket langganan.',
            'subscription_ends_at.required' => 'Pilih tanggal berakhir langganan.',
            'subscription_ends_at.date' => 'Format tanggal berakhir tidak valid.',
        ];
    }
}

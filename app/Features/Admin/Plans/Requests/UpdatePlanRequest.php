<?php

namespace App\Features\Admin\Plans\Requests;

use App\Enums\BillingCycle;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePlanRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:60'],
            'description' => ['nullable', 'string', 'max:255'],
            'max_accounts' => ['required', 'integer', 'min:1', 'max:1000'],
            'max_contents' => ['required', 'integer', 'min:1', 'max:100000'],
            'included_members' => ['required', 'integer', 'min:1', 'max:100'],
            'can_add_members' => ['required', 'boolean'],
            'member_pack_size' => ['required', 'integer', 'min:1', 'max:50'],
            'is_active' => ['required', 'boolean'],
            'prices' => ['required', 'array', 'min:1'],
            'prices.*.billing_cycle' => ['required', Rule::enum(BillingCycle::class)],
            'prices.*.price' => ['required', 'integer', 'min:0'],
            'prices.*.member_pack_price' => ['required', 'integer', 'min:0'],
            'prices.*.is_active' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Nama paket wajib diisi.',
            'max_accounts.min' => 'Maksimal akun minimal 1.',
            'max_contents.min' => 'Maksimal konten minimal 1.',
            'prices.*.price.min' => 'Harga tidak boleh negatif.',
            'prices.*.member_pack_price.min' => 'Harga paket anggota tidak boleh negatif.',
        ];
    }
}

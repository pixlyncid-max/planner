<?php

namespace App\Features\Admin\Coupons\Requests;

use App\Enums\BillingCycle;
use App\Enums\CouponType;
use App\Models\Coupon;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCouponRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('code')) {
            $code = strtoupper(trim((string) $this->input('code')));
            $this->merge([
                'code' => $code,
                'name' => trim((string) $this->input('name', '')) !== '' ? trim((string) $this->input('name')) : $code,
            ]);
        }
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        /** @var Coupon $coupon */
        $coupon = $this->route('coupon');

        return [
            'code' => ['required', 'string', 'max:40', 'alpha_dash', Rule::unique('coupons', 'code')->ignore($coupon->id)],
            'name' => ['required', 'string', 'max:100'],
            'type' => ['required', Rule::enum(CouponType::class)],
            'value' => [
                'required',
                'integer',
                'min:1',
                $this->input('type') === CouponType::Percent->value ? 'max:100' : 'max:100000000',
            ],
            'plan_id' => ['nullable', 'integer', 'exists:plans,id'],
            'billing_cycle' => ['nullable', Rule::enum(BillingCycle::class)],
            'valid_from' => ['nullable', 'date'],
            'valid_until' => ['nullable', 'date', 'after_or_equal:valid_from'],
            'max_redemptions' => ['nullable', 'integer', 'min:1', 'max:100000'],
            'one_per_workspace' => ['required', 'boolean'],
            'is_active' => ['required', 'boolean'],
            'note' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'code.required' => 'Kode kupon wajib diisi.',
            'code.unique' => 'Kode kupon sudah digunakan.',
            'code.alpha_dash' => 'Kode kupon hanya boleh berisi huruf, angka, tanda hubung, dan garis bawah.',
            'value.required' => 'Nilai kupon wajib diisi.',
            'value.min' => 'Nilai kupon minimal 1.',
            'value.max' => 'Nilai kupon persen maksimal 100.',
            'valid_until.after_or_equal' => 'Tanggal berakhir harus sama atau setelah tanggal mulai.',
        ];
    }
}

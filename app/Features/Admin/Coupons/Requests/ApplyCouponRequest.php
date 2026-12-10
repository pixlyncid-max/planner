<?php

namespace App\Features\Admin\Coupons\Requests;

use App\Enums\BillingCycle;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ApplyCouponRequest extends FormRequest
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
            'coupon_code' => ['required', 'string', 'max:40'],
            'workspace_id' => ['required', 'integer', 'exists:workspaces,id'],
            'plan_id' => ['required', 'integer', 'exists:plans,id'],
            'billing_cycle' => ['required', Rule::enum(BillingCycle::class)],
            'quantity' => ['required', 'integer', 'min:1', 'max:36'],
            'extra_member_packs' => ['nullable', 'integer', 'min:0', 'max:50'],
        ];
    }
}

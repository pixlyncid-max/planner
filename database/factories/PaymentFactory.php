<?php

namespace Database\Factories;

use App\Enums\BillingCycle;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Models\Payment;
use App\Models\Plan;
use App\Models\Workspace;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Payment>
 */
class PaymentFactory extends Factory
{
    public function definition(): array
    {
        return [
            'workspace_id' => Workspace::factory(),
            'plan_id' => Plan::factory(),
            'billing_cycle' => BillingCycle::Monthly,
            'quantity' => 1,
            'months' => 1,
            'base_amount' => 149000,
            'member_packs' => 0,
            'member_amount' => 0,
            'discount_amount' => 0,
            'coupon_id' => null,
            'total_amount' => 149000,
            'is_complimentary' => false,
            'method' => PaymentMethod::Transfer,
            'paid_at' => now(),
            'status' => PaymentStatus::Paid,
            'note' => null,
            'proof_path' => null,
            'recorded_by' => null,
            'voided_at' => null,
            'voided_by' => null,
            'void_reason' => null,
        ];
    }
}

<?php

namespace Database\Factories;

use App\Enums\BillingCycle;
use App\Models\Plan;
use App\Models\SubscriptionPeriod;
use App\Models\Workspace;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SubscriptionPeriod>
 */
class SubscriptionPeriodFactory extends Factory
{
    public function definition(): array
    {
        return [
            'workspace_id' => Workspace::factory(),
            'plan_id' => Plan::factory(),
            'billing_cycle' => BillingCycle::Monthly,
            'months' => 1,
            'starts_on' => now()->toDateString(),
            'ends_on' => now()->addMonth()->toDateString(),
            'payment_id' => null,
            'created_by' => null,
            'created_at' => now(),
        ];
    }
}

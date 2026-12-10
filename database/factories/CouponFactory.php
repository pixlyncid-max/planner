<?php

namespace Database\Factories;

use App\Enums\CouponType;
use App\Models\Coupon;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Coupon>
 */
class CouponFactory extends Factory
{
    public function definition(): array
    {
        return [
            'code' => strtoupper(fake()->unique()->lexify('PROMO????')),
            'type' => CouponType::Percent,
            'value' => 20,
            'plan_id' => null,
            'billing_cycle' => null,
            'valid_from' => now()->subDay()->toDateString(),
            'valid_until' => now()->addMonth()->toDateString(),
            'max_redemptions' => 100,
            'one_per_workspace' => true,
            'is_active' => true,
            'note' => null,
        ];
    }
}

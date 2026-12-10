<?php

namespace Database\Factories;

use App\Enums\PlanCode;
use App\Models\Plan;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Plan>
 */
class PlanFactory extends Factory
{
    public function definition(): array
    {
        return [
            'code' => PlanCode::Pro,
            'name' => 'Pro',
            'description' => 'Untuk tim dan agensi.',
            'max_accounts' => 15,
            'max_contents' => null,
            'included_members' => 5,
            'can_add_members' => true,
            'member_pack_size' => 5,
            'sort_order' => 2,
            'is_active' => true,
        ];
    }

    public function starter(): static
    {
        return $this->state(fn () => [
            'code' => PlanCode::Starter,
            'name' => 'Starter',
            'description' => 'Untuk kreator tunggal.',
            'max_accounts' => 3,
            'max_contents' => 150,
            'included_members' => 0,
            'can_add_members' => false,
            'member_pack_size' => 5,
            'sort_order' => 1,
        ]);
    }
}

<?php

namespace Database\Factories;

use App\Enums\BillingCycle;
use App\Enums\PlanCode;
use App\Enums\WorkspaceStatus;
use App\Models\Plan;
use App\Models\Workspace;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Workspace>
 */
class WorkspaceFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->company(),
            'plan_id' => fn () => Plan::query()->where('code', PlanCode::Pro->value)->value('id')
                ?? Plan::factory()->create(['code' => PlanCode::Pro, 'name' => 'Pro'])->id,
            'billing_cycle' => BillingCycle::Monthly,
            'extra_member_packs' => 0,
            'status' => WorkspaceStatus::Active,
            'expires_on' => now()->addMonth()->toDateString(),
            'notes' => null,
            'created_by' => null,
        ];
    }

    public function expired(): static
    {
        return $this->state(fn () => [
            'status' => WorkspaceStatus::Active,
            'expires_on' => now()->subDays(10)->toDateString(),
        ]);
    }

    public function suspended(): static
    {
        return $this->state(fn () => [
            'status' => WorkspaceStatus::Suspended,
        ]);
    }
}

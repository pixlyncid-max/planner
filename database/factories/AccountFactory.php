<?php

namespace Database\Factories;

use App\Enums\Platform;
use App\Models\Account;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Account>
 */
class AccountFactory extends Factory
{
    public function definition(): array
    {
        return [
            'workspace_id' => null,
            'user_id' => null,
            'name' => fake()->company(),
            'platform' => fake()->randomElement(Platform::cases()),
            'color' => fake()->randomElement([
                '#e8883a',
                '#9b6ee8',
                '#4a86f0',
                '#3fa56a',
                '#e56ba0',
                '#2fb5a8',
                '#d9b13b',
                '#e5605a',
            ]),
            'weekly_target' => fake()->numberBetween(0, 5),
            'monthly_target' => 0,
            'sort_order' => fake()->numberBetween(1, 10),
            'archived_at' => null,
        ];
    }

    public function configure(): static
    {
        return $this->afterMaking(function (Account $account): void {
            if ($account->workspace_id === null && $account->user_id !== null) {
                $account->workspace_id = User::query()->whereKey($account->user_id)->value('workspace_id');
            }

            if ($account->workspace_id === null) {
                $account->workspace_id = Workspace::factory()->create()->id;
            }
        });
    }
}

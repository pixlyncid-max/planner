<?php

namespace Database\Factories;

use App\Models\Pillar;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Pillar>
 */
class PillarFactory extends Factory
{
    public function definition(): array
    {
        return [
            'workspace_id' => null,
            'user_id' => null,
            'name' => fake()->unique()->word(),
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
            'archived_at' => null,
        ];
    }

    public function configure(): static
    {
        return $this->afterMaking(function (Pillar $pillar): void {
            if ($pillar->workspace_id === null && $pillar->user_id !== null) {
                $pillar->workspace_id = User::query()->whereKey($pillar->user_id)->value('workspace_id');
            }

            if ($pillar->workspace_id === null) {
                $pillar->workspace_id = Workspace::factory()->create()->id;
            }
        });
    }
}

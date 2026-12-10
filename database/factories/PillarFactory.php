<?php

namespace Database\Factories;

use App\Models\Pillar;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Pillar>
 */
class PillarFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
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
}

<?php

namespace Database\Factories;

use App\Enums\ContentFormat;
use App\Enums\ContentStatus;
use App\Models\Account;
use App\Models\Content;
use App\Models\Pillar;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Content>
 */
class ContentFactory extends Factory
{
    public function definition(): array
    {
        return [
            'account_id' => Account::factory(),
            'pillar_id' => Pillar::factory(),
            'title' => fake()->sentence(4),
            'format' => fake()->randomElement(ContentFormat::cases()),
            'status' => ContentStatus::Idea,
            'publish_at' => fake()->optional()->dateTimeBetween('-1 week', '+2 weeks'),
            'caption' => fake()->optional()->paragraph(),
            'production_notes' => fake()->optional()->sentence(),
            'asset_url' => null,
            'board_position' => 1,
        ];
    }
}

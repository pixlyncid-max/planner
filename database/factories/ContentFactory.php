<?php

namespace Database\Factories;

use App\Enums\ContentFormat;
use App\Enums\ContentStatus;
use App\Models\Account;
use App\Models\Content;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Content>
 */
class ContentFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'account_id' => fn (array $attributes) => Account::factory()->create([
                'user_id' => $attributes['user_id'],
            ])->id,
            'pillar_id' => null,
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

    public function configure(): static
    {
        return $this->afterMaking(function (Content $content): void {
            if ($content->account_id !== null) {
                $accountUserId = Account::query()->whereKey($content->account_id)->value('user_id');
                if ($accountUserId !== null && $content->user_id !== (int) $accountUserId) {
                    $content->user_id = (int) $accountUserId;
                }
            }
        });
    }
}

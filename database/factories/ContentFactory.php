<?php

namespace Database\Factories;

use App\Enums\ContentFormat;
use App\Enums\ContentStatus;
use App\Enums\ContentType;
use App\Models\Account;
use App\Models\Content;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Content>
 */
class ContentFactory extends Factory
{
    public function definition(): array
    {
        return [
            'workspace_id' => null,
            'user_id' => null,
            'account_id' => null,
            'pillar_id' => null,
            'title' => fake()->sentence(4),
            'format' => fake()->randomElement(ContentFormat::cases()),
            'content_type' => ContentType::Feed,
            'status' => ContentStatus::Idea,
            'publish_at' => fake()->optional()->dateTimeBetween('-1 week', '+2 weeks'),
            'publish_date' => null,
            'publish_time' => null,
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
                $accountWorkspaceId = Account::withoutGlobalScope('workspace')
                    ->whereKey($content->account_id)
                    ->value('workspace_id');
                if ($accountWorkspaceId !== null) {
                    $content->workspace_id = (int) $accountWorkspaceId;
                }
            }

            if ($content->workspace_id === null && $content->user_id !== null) {
                $content->workspace_id = User::query()->whereKey($content->user_id)->value('workspace_id');
            }

            if ($content->workspace_id === null) {
                $content->workspace_id = Workspace::factory()->create()->id;
            }

            if ($content->account_id === null) {
                $content->account_id = Account::factory()->create([
                    'workspace_id' => $content->workspace_id,
                    'user_id' => $content->user_id,
                ])->id;
            }
        });
    }
}

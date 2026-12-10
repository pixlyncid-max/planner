<?php

namespace Database\Factories;

use App\Models\Account;
use App\Models\Report;
use App\Models\Workspace;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Report>
 */
class ReportFactory extends Factory
{
    public function definition(): array
    {
        return [
            'workspace_id' => Workspace::factory(),
            'account_id' => fn (array $attributes) => Account::factory()->create([
                'workspace_id' => $attributes['workspace_id'],
            ])->id,
            'content_id' => null,
            'pillar_id' => null,
            'title' => fake()->sentence(4),
            'posted_date' => now()->toDateString(),
            'evaluation' => fake()->optional()->sentence(),
            'impressions' => 1500,
            'reach' => 1200,
            'views' => 1400,
            'likes' => 80,
            'comments' => 12,
            'shares' => 5,
            'saves' => 15,
            'link_clicks' => 20,
            'follower_gain' => 4,
            'engagement_rate' => 9.33,
            'created_by' => null,
        ];
    }

    public function configure(): static
    {
        return $this->afterMaking(function (Report $report): void {
            if ($report->account_id !== null) {
                $accountWorkspaceId = Account::withoutGlobalScope('workspace')
                    ->whereKey($report->account_id)
                    ->value('workspace_id');

                if ($accountWorkspaceId !== null && $report->workspace_id !== (int) $accountWorkspaceId) {
                    $report->workspace_id = (int) $accountWorkspaceId;
                }
            }
        });
    }
}

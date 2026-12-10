<?php

namespace App\Features\Reports\Actions;

use App\Models\Content;
use App\Models\Report;
use App\Models\User;

class SaveReport
{
    public function __construct(private readonly CalculateEngagementRate $calculateEngagementRate) {}

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function handle(User $actor, array $attributes, ?Report $existing = null): Report
    {
        $contentId = isset($attributes['content_id']) && $attributes['content_id'] !== null
            ? (int) $attributes['content_id']
            : null;

        $linkedContent = $contentId !== null
            ? Content::query()->find($contentId)
            : null;

        // Enforce 1 report per content when content_id is selected
        if ($existing === null && $linkedContent !== null) {
            $existing = Report::query()->where('content_id', $linkedContent->id)->first();
        }

        $pillarId = $attributes['pillar_id'] ?? $linkedContent?->pillar_id;

        $reach = $this->nullableInt($attributes['reach'] ?? null);
        $impressions = $this->nullableInt($attributes['impressions'] ?? null);
        $likes = $this->nullableInt($attributes['likes'] ?? null);
        $comments = $this->nullableInt($attributes['comments'] ?? null);
        $shares = $this->nullableInt($attributes['shares'] ?? null);
        $saves = $this->nullableInt($attributes['saves'] ?? null);

        $engagementRate = $this->calculateEngagementRate->handle(
            reach: $reach,
            impressions: $impressions,
            likes: $likes,
            comments: $comments,
            shares: $shares,
            saves: $saves,
        );

        $payload = [
            'workspace_id' => $actor->workspace_id,
            'account_id' => (int) ($attributes['account_id'] ?? $linkedContent?->account_id),
            'content_id' => $linkedContent?->id,
            'pillar_id' => $pillarId !== null ? (int) $pillarId : null,
            'title' => (string) $attributes['title'],
            'posted_date' => (string) $attributes['posted_date'],
            'evaluation' => $attributes['evaluation'] ?? null,
            'impressions' => $impressions,
            'reach' => $reach,
            'views' => $this->nullableInt($attributes['views'] ?? null),
            'likes' => $likes,
            'comments' => $comments,
            'shares' => $shares,
            'saves' => $saves,
            'link_clicks' => $this->nullableInt($attributes['link_clicks'] ?? null),
            'follower_gain' => $this->nullableInt($attributes['follower_gain'] ?? null),
            'engagement_rate' => $engagementRate,
        ];

        if ($existing !== null) {
            $existing->update($payload);

            return $existing->fresh();
        }

        return Report::create([
            ...$payload,
            'created_by' => $actor->id,
        ]);
    }

    private function nullableInt(mixed $value): ?int
    {
        if ($value === null || $value === '') {
            return null;
        }

        return (int) $value;
    }
}

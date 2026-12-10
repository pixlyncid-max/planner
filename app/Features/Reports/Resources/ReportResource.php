<?php

namespace App\Features\Reports\Resources;

use App\Models\Report;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Report
 */
class ReportResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $interactions = (int) ($this->likes ?? 0)
            + (int) ($this->comments ?? 0)
            + (int) ($this->shares ?? 0)
            + (int) ($this->saves ?? 0);

        return [
            'id' => $this->id,
            'accountId' => $this->account_id,
            'account' => $this->whenLoaded('account', fn () => [
                'id' => $this->account->id,
                'name' => $this->account->name,
                'platform' => $this->account->platform->value,
                'platformLabel' => $this->account->platform->label(),
                'color' => $this->account->color,
            ]),
            'contentId' => $this->content_id,
            'pillarId' => $this->pillar_id,
            'pillar' => $this->whenLoaded('pillar', fn () => $this->pillar ? [
                'id' => $this->pillar->id,
                'name' => $this->pillar->name,
                'color' => $this->pillar->color,
            ] : null),
            'title' => $this->title,
            'postedDate' => $this->posted_date?->format('Y-m-d'),
            'evaluation' => $this->evaluation,
            'impressions' => $this->impressions,
            'reach' => $this->reach,
            'views' => $this->views,
            'likes' => $this->likes,
            'comments' => $this->comments,
            'shares' => $this->shares,
            'saves' => $this->saves,
            'linkClicks' => $this->link_clicks,
            'followerGain' => $this->follower_gain,
            'interactions' => $interactions,
            'engagementRate' => $this->engagement_rate !== null ? (float) $this->engagement_rate : null,
        ];
    }
}

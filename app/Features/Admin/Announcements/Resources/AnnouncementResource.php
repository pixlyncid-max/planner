<?php

namespace App\Features\Admin\Announcements\Resources;

use App\Models\Announcement;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Announcement
 */
class AnnouncementResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $targetLabel = match ($this->target) {
            'plan' => 'Paket: '.($this->targetPlan?->name ?? '-'),
            'workspace' => 'Pelanggan: '.($this->targetWorkspace?->name ?? '-'),
            default => 'Semua pelanggan',
        };

        return [
            'id' => $this->id,
            'title' => $this->title,
            'body' => $this->body,
            'level' => $this->level->value,
            'levelLabel' => $this->level->label(),
            'target' => $this->target,
            'targetPlanId' => $this->target_plan_id,
            'targetWorkspaceId' => $this->target_workspace_id,
            'targetLabel' => $targetLabel,
            'startsAt' => $this->starts_at?->format('Y-m-d'),
            'endsAt' => $this->ends_at?->format('Y-m-d'),
            'isActive' => $this->is_active,
            'readsCount' => (int) ($this->reads_count ?? 0),
            'createdAt' => $this->created_at?->format('Y-m-d'),
        ];
    }
}

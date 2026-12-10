<?php

namespace App\Features\Admin\ActivityLog\Resources;

use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin ActivityLog
 */
class ActivityLogResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'workspaceId' => $this->workspace_id,
            'workspaceName' => $this->workspace?->name ?? 'Sistem / Umum',
            'userId' => $this->user_id,
            'actorName' => $this->actor?->name ?? 'Sistem',
            'impersonatorId' => $this->impersonator_id,
            'impersonatorName' => $this->impersonator?->name,
            'isImpersonated' => $this->impersonator_id !== null,
            'event' => $this->event,
            'description' => $this->description,
            'ip' => $this->ip,
            'createdAt' => $this->created_at->format('Y-m-d H:i:s'),
        ];
    }
}

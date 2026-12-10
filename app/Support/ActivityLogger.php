<?php

namespace App\Support;

use App\Models\ActivityLog;
use App\Models\User;

class ActivityLogger
{
    /**
     * @param  array<string, mixed>|null  $properties
     */
    public function log(
        ?int $workspaceId,
        ?User $actor,
        string $event,
        string $description,
        ?string $subjectType = null,
        ?int $subjectId = null,
        ?array $properties = null,
    ): void {
        ActivityLog::create([
            'workspace_id' => $workspaceId,
            'user_id' => $actor?->id,
            'impersonator_id' => null,
            'event' => $event,
            'subject_type' => $subjectType,
            'subject_id' => $subjectId,
            'description' => $description,
            'properties' => $properties,
            'ip' => request()?->ip(),
            'user_agent' => request()?->userAgent() ? substr((string) request()->userAgent(), 0, 255) : null,
            'created_at' => now(),
        ]);
    }
}

<?php

namespace App\Support;

use App\Models\ActivityLog;
use App\Models\User;

class ActivityLogger
{
    private const SENSITIVE_KEYS = [
        'password',
        'password_confirmation',
        'current_password',
        'new_password',
        'token',
        'secret',
        'remember_token',
        '_token',
    ];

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
        ?int $impersonatorId = null,
    ): void {
        $resolvedImpersonatorId = $impersonatorId;
        if ($resolvedImpersonatorId === null && app()->bound('request') && request()->hasSession()) {
            $sessionAdminId = request()->session()->get('impersonation.admin_id');
            if (is_numeric($sessionAdminId)) {
                $resolvedImpersonatorId = (int) $sessionAdminId;
            }
        }

        ActivityLog::create([
            'workspace_id' => $workspaceId,
            'user_id' => $actor?->id,
            'impersonator_id' => $resolvedImpersonatorId,
            'event' => $event,
            'subject_type' => $subjectType,
            'subject_id' => $subjectId,
            'description' => $description,
            'properties' => $properties !== null ? $this->sanitizeProperties($properties) : null,
            'ip' => request()?->ip(),
            'user_agent' => request()?->userAgent() ? substr((string) request()->userAgent(), 0, 255) : null,
            'created_at' => now(),
        ]);
    }

    /**
     * Strip sensitive credential keys so passwords or tokens are never persisted.
     *
     * @param  array<string, mixed>  $properties
     * @return array<string, mixed>
     */
    private function sanitizeProperties(array $properties): array
    {
        $sanitized = [];

        foreach ($properties as $key => $value) {
            $lowerKey = strtolower((string) $key);
            if (in_array($lowerKey, self::SENSITIVE_KEYS, true)) {
                continue;
            }

            if (is_array($value)) {
                $sanitized[$key] = $this->sanitizeProperties($value);
            } else {
                $sanitized[$key] = $value;
            }
        }

        return $sanitized;
    }
}

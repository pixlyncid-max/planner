<?php

namespace App\Features\Team\Actions;

use App\Models\User;
use App\Support\ActivityLogger;

class ToggleMemberStatus
{
    public function __construct(private readonly ActivityLogger $logger) {}

    public function handle(User $actor, User $member): bool
    {
        $nextActive = ! $member->is_active;
        $member->update(['is_active' => $nextActive]);

        $this->logger->log(
            workspaceId: $member->workspace_id,
            actor: $actor,
            event: $nextActive ? 'team.member_activated' : 'team.member_deactivated',
            description: ($nextActive ? 'Mengaktifkan' : 'Menonaktifkan')." anggota {$member->name}",
            subjectType: 'user',
            subjectId: $member->id,
        );

        return $nextActive;
    }
}

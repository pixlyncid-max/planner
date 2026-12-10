<?php

namespace App\Features\Team\Actions;

use App\Models\User;
use App\Support\ActivityLogger;

class RemoveTeamMember
{
    public function __construct(private readonly ActivityLogger $logger) {}

    public function handle(User $actor, User $member): void
    {
        $name = $member->name;
        $email = $member->email;
        $workspaceId = $member->workspace_id;
        $memberId = $member->id;

        $member->delete();

        $this->logger->log(
            workspaceId: $workspaceId,
            actor: $actor,
            event: 'team.member_removed',
            description: "Menghapus anggota tim {$name} ({$email})",
            subjectType: 'user',
            subjectId: $memberId,
        );
    }
}

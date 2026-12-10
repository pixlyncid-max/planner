<?php

namespace App\Features\Team\Actions;

use App\Models\User;
use App\Support\ActivityLogger;

class ResetMemberPassword
{
    public function __construct(private readonly ActivityLogger $logger) {}

    public function handle(User $actor, User $member, string $newPassword): void
    {
        $member->update([
            'password' => $newPassword,
            'must_change_password' => true,
        ]);

        $this->logger->log(
            workspaceId: $member->workspace_id,
            actor: $actor,
            event: 'team.password_reset',
            description: "Mereset kata sandi anggota {$member->name}",
            subjectType: 'user',
            subjectId: $member->id,
        );
    }
}

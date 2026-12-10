<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Workspace;

class WorkspacePolicy
{
    public function view(User $user, Workspace $workspace): bool
    {
        return $user->workspace_id !== null && $user->workspace_id === $workspace->id;
    }

    public function manageTeam(User $user, Workspace $workspace): bool
    {
        return $user->isOwner()
            && $user->workspace_id !== null
            && $user->workspace_id === $workspace->id
            && (bool) ($workspace->plan?->can_add_members ?? false);
    }

    public function viewBilling(User $user, Workspace $workspace): bool
    {
        return $user->isOwner()
            && $user->workspace_id !== null
            && $user->workspace_id === $workspace->id;
    }
}

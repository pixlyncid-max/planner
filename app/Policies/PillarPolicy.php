<?php

namespace App\Policies;

use App\Models\Pillar;
use App\Models\User;

class PillarPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->workspace_id !== null;
    }

    public function view(User $user, Pillar $pillar): bool
    {
        return $user->workspace_id !== null && $pillar->workspace_id === $user->workspace_id;
    }

    public function create(User $user): bool
    {
        return $user->workspace_id !== null;
    }

    public function update(User $user, Pillar $pillar): bool
    {
        return $user->workspace_id !== null && $pillar->workspace_id === $user->workspace_id;
    }

    public function delete(User $user, Pillar $pillar): bool
    {
        return $user->isOwner()
            && $user->workspace_id !== null
            && $pillar->workspace_id === $user->workspace_id;
    }
}

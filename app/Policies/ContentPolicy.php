<?php

namespace App\Policies;

use App\Models\Content;
use App\Models\User;

class ContentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->workspace_id !== null;
    }

    public function view(User $user, Content $content): bool
    {
        return $user->workspace_id !== null && $content->workspace_id === $user->workspace_id;
    }

    public function create(User $user): bool
    {
        return $user->workspace_id !== null;
    }

    public function update(User $user, Content $content): bool
    {
        return $user->workspace_id !== null && $content->workspace_id === $user->workspace_id;
    }

    public function delete(User $user, Content $content): bool
    {
        return $user->workspace_id !== null && $content->workspace_id === $user->workspace_id;
    }
}

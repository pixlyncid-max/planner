<?php

namespace App\Policies;

use App\Models\ChecklistTemplate;
use App\Models\User;

class ChecklistTemplatePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->workspace_id !== null;
    }

    public function view(User $user, ChecklistTemplate $template): bool
    {
        return $user->workspace_id !== null && $template->workspace_id === $user->workspace_id;
    }

    public function create(User $user): bool
    {
        return $user->workspace_id !== null;
    }

    public function update(User $user, ChecklistTemplate $template): bool
    {
        return $user->workspace_id !== null && $template->workspace_id === $user->workspace_id;
    }

    public function delete(User $user, ChecklistTemplate $template): bool
    {
        return $user->workspace_id !== null
            && $template->workspace_id === $user->workspace_id
            && $user->isOwner();
    }
}

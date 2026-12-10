<?php

namespace App\Policies;

use App\Models\Account;
use App\Models\User;

class AccountPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->workspace_id !== null;
    }

    public function view(User $user, Account $account): bool
    {
        return $user->workspace_id !== null && $account->workspace_id === $user->workspace_id;
    }

    public function create(User $user): bool
    {
        return $user->workspace_id !== null;
    }

    public function update(User $user, Account $account): bool
    {
        return $user->workspace_id !== null && $account->workspace_id === $user->workspace_id;
    }

    public function delete(User $user, Account $account): bool
    {
        return $user->isOwner()
            && $user->workspace_id !== null
            && $account->workspace_id === $user->workspace_id;
    }
}

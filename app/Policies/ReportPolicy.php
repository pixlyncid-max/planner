<?php

namespace App\Policies;

use App\Models\Report;
use App\Models\User;

class ReportPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->workspace_id !== null;
    }

    public function view(User $user, Report $report): bool
    {
        return $user->workspace_id !== null && $report->workspace_id === $user->workspace_id;
    }

    public function create(User $user): bool
    {
        return $user->workspace_id !== null;
    }

    public function update(User $user, Report $report): bool
    {
        return $user->workspace_id !== null && $report->workspace_id === $user->workspace_id;
    }

    public function delete(User $user, Report $report): bool
    {
        return $user->workspace_id !== null && $report->workspace_id === $user->workspace_id;
    }
}

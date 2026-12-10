<?php

namespace App\Features\Notifications\Queries;

use App\Models\Announcement;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class ActiveAnnouncementsForUser
{
    /**
     * @return Collection<int, Announcement>
     */
    public function handle(User $user): Collection
    {
        $workspace = $user->workspace;
        if (! $workspace) {
            return collect();
        }

        $now = now();

        return Announcement::query()
            ->where('is_active', true)
            ->where(function (Builder $q) use ($now): void {
                $q->whereNull('starts_at')->orWhere('starts_at', '<=', $now);
            })
            ->where(function (Builder $q) use ($now): void {
                $q->whereNull('ends_at')->orWhere('ends_at', '>=', $now);
            })
            ->where(function (Builder $q) use ($workspace): void {
                $q->where('target', 'all')
                    ->orWhere(function (Builder $sub) use ($workspace): void {
                        $sub->where('target', 'plan')
                            ->where('target_plan_id', $workspace->plan_id);
                    })
                    ->orWhere(function (Builder $sub) use ($workspace): void {
                        $sub->where('target', 'workspace')
                            ->where('target_workspace_id', $workspace->id);
                    });
            })
            ->withExists(['reads as is_read' => fn (Builder $q) => $q->where('user_id', $user->id)])
            ->orderByDesc('id')
            ->get();
    }
}

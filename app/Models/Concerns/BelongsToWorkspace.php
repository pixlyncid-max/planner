<?php

namespace App\Models\Concerns;

use App\Models\Workspace;
use App\Support\TenantContext;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Auth;

trait BelongsToWorkspace
{
    public static function bootBelongsToWorkspace(): void
    {
        static::addGlobalScope('workspace', function (Builder $builder): void {
            $context = app(TenantContext::class);

            if ($context->isBypassed()) {
                return;
            }

            $workspaceId = $context->id();

            if ($workspaceId === null && Auth::check()) {
                $user = Auth::user();
                if ($user->isAdmin() && $user->workspace_id === null) {
                    return;
                }

                $workspaceId = $user->workspace_id ?? 0;
            }

            if ($workspaceId !== null) {
                $builder->where($builder->qualifyColumn('workspace_id'), $workspaceId);
            }
        });

        static::creating(function (Model $model): void {
            if ($model->getAttribute('workspace_id') !== null) {
                return;
            }

            $context = app(TenantContext::class);
            $workspaceId = $context->id();

            if ($workspaceId === null && Auth::check()) {
                $workspaceId = Auth::user()->workspace_id;
            }

            if ($workspaceId !== null) {
                $model->setAttribute('workspace_id', $workspaceId);
            }
        });
    }

    public function workspace(): BelongsTo
    {
        return $this->belongsTo(Workspace::class);
    }

    public function scopeForWorkspace(Builder $query, int $workspaceId): Builder
    {
        return $query
            ->withoutGlobalScope('workspace')
            ->where($query->qualifyColumn('workspace_id'), $workspaceId);
    }
}

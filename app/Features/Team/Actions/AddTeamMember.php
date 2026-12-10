<?php

namespace App\Features\Team\Actions;

use App\Enums\Role;
use App\Enums\ThemePreference;
use App\Models\User;
use App\Models\Workspace;
use App\Support\ActivityLogger;
use App\Support\PlanLimits;
use Illuminate\Validation\ValidationException;

class AddTeamMember
{
    public function __construct(
        private readonly PlanLimits $planLimits,
        private readonly ActivityLogger $logger,
    ) {}

    /**
     * @param  array{name: string, email: string, password: string}  $attributes
     */
    public function handle(User $actor, Workspace $workspace, array $attributes): User
    {
        if (! $this->planLimits->canAddMember($workspace)) {
            throw ValidationException::withMessages([
                'limit' => $this->planLimits->memberLimitMessage(),
            ]);
        }

        $member = User::create([
            'workspace_id' => $workspace->id,
            'name' => $attributes['name'],
            'email' => $attributes['email'],
            'password' => $attributes['password'],
            'role' => Role::Member,
            'is_active' => true,
            'must_change_password' => true,
            'theme_preference' => ThemePreference::System,
            'email_verified_at' => now(),
        ]);

        $this->logger->log(
            workspaceId: $workspace->id,
            actor: $actor,
            event: 'team.member_added',
            description: "Menambahkan anggota tim {$member->name} ({$member->email})",
            subjectType: 'user',
            subjectId: $member->id,
        );

        return $member;
    }
}

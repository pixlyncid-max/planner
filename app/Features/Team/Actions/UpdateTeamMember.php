<?php

namespace App\Features\Team\Actions;

use App\Models\User;

class UpdateTeamMember
{
    public function handle(User $member, string $name): User
    {
        $member->update(['name' => $name]);

        return $member->fresh();
    }
}

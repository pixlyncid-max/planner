<?php

namespace App\Features\Settings\Actions;

use App\Models\User;

class UpdateProfile
{
    public function handle(User $user, string $name): User
    {
        $user->update([
            'name' => $name,
        ]);

        return $user;
    }
}

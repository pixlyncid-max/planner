<?php

namespace App\Features\Settings\Actions;

use App\Models\User;

class ChangePassword
{
    public function handle(User $user, string $newPassword): User
    {
        $user->update([
            'password' => $newPassword,
            'must_change_password' => false,
        ]);

        return $user;
    }
}

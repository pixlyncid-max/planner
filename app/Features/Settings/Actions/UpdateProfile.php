<?php

namespace App\Features\Settings\Actions;

use App\Models\User;

class UpdateProfile
{
    /**
     * @param  array{name: string, username?: string, email?: string}  $data
     */
    public function handle(User $user, array $data): User
    {
        $updates = ['name' => trim($data['name'])];

        if (isset($data['username'])) {
            $updates['username'] = mb_strtolower(trim($data['username']));
        }

        if (isset($data['email'])) {
            $updates['email'] = mb_strtolower(trim($data['email']));
        }

        $user->update($updates);

        return $user;
    }
}

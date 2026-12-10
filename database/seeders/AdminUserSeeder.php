<?php

namespace Database\Seeders;

use App\Enums\Role;
use App\Enums\ThemePreference;
use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

class AdminUserSeeder extends Seeder
{
    /**
     * Seed the single admin user from environment configuration.
     */
    public function run(): void
    {
        $email = config('admin.email');
        $password = config('admin.password');

        if (! is_string($email) || $email === '' || ! is_string($password) || $password === '') {
            throw new RuntimeException('ADMIN_EMAIL and ADMIN_PASSWORD must be configured.');
        }

        User::updateOrCreate(
            ['email' => $email],
            [
                'workspace_id' => null,
                'name' => 'Admin',
                'password' => $password,
                'role' => Role::Admin,
                'is_active' => true,
                'must_change_password' => false,
                'theme_preference' => ThemePreference::Dark,
                'email_verified_at' => now(),
            ],
        );
    }
}

<?php

namespace Database\Factories;

use App\Enums\EffectsPreference;
use App\Enums\Role;
use App\Enums\ThemePreference;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'workspace_id' => Workspace::factory(),
            'name' => fake()->name(),
            'username' => fake()->unique()->regexify('[a-z]{5,10}[0-9]{2,4}'),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'role' => Role::Owner,
            'is_active' => true,
            'must_change_password' => false,
            'theme_preference' => ThemePreference::Dark,
            'effects_preference' => EffectsPreference::Full,
            'last_login_at' => null,
            'remember_token' => Str::random(10),
        ];
    }

    public function configure(): static
    {
        return $this;
    }

    public function admin(): static
    {
        return $this->state(fn () => [
            'workspace_id' => null,
            'role' => Role::Admin,
            'is_active' => true,
        ]);
    }

    public function member(): static
    {
        return $this->state(fn () => [
            'role' => Role::Member,
        ]);
    }

    public function expired(): static
    {
        return $this->state(fn () => [
            'workspace_id' => Workspace::factory()->expired(),
        ]);
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function mustChangePassword(): static
    {
        return $this->state(fn () => [
            'must_change_password' => true,
        ]);
    }

    public function unverified(): static
    {
        return $this->state(fn () => [
            'email_verified_at' => null,
        ]);
    }
}

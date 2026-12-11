<?php

namespace Tests\Feature;

use App\Enums\EffectsPreference;
use App\Enums\ThemePreference;
use App\Models\Account;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class ThemePreferenceTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_update_theme_preference(): void
    {
        $this->patch('/tema', ['theme_preference' => ThemePreference::Light->value])
            ->assertRedirect('/login');
    }

    public function test_customer_can_save_theme_preference_and_persist_in_shared_props_and_html(): void
    {
        $user = User::factory()->create([
            'theme_preference' => ThemePreference::System,
        ]);

        foreach (ThemePreference::cases() as $preference) {
            $this->actingAs($user)
                ->patch('/tema', ['theme_preference' => $preference->value])
                ->assertRedirect();

            $this->assertSame($preference, $user->fresh()->theme_preference);

            $response = $this->actingAs($user)->get('/dashboard');
            $response->assertOk();
            $response->assertSee('data-theme-pref="'.$preference->value.'"', false);
            $response->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Dashboard/Index')
                ->where('auth.user.themePreference', $preference->value),
            );
        }
    }

    public function test_admin_can_save_theme_preference(): void
    {
        $admin = User::factory()->admin()->create([
            'theme_preference' => ThemePreference::Dark,
        ]);

        $this->actingAs($admin)
            ->patch('/tema', ['theme_preference' => ThemePreference::Light->value])
            ->assertRedirect();

        $this->assertSame(ThemePreference::Light, $admin->fresh()->theme_preference);
    }

    public function test_invalid_theme_preference_is_rejected(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->patch('/tema', ['theme_preference' => 'sepia'])
            ->assertSessionHasErrors('theme_preference');
    }

    public function test_customer_can_save_effects_preference_and_persist_in_shared_props_and_html(): void
    {
        $user = User::factory()->create([
            'effects_preference' => EffectsPreference::Full,
        ]);

        foreach (EffectsPreference::cases() as $preference) {
            $this->actingAs($user)
                ->patch('/efek', ['effects_preference' => $preference->value])
                ->assertRedirect();

            $this->assertSame($preference, $user->fresh()->effects_preference);

            $response = $this->actingAs($user)->get('/dashboard');
            $response->assertOk();
            $response->assertSee('data-effects="'.$preference->value.'"', false);
            $response->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Dashboard/Index')
                ->where('auth.user.effectsPreference', $preference->value),
            );
        }
    }

    public function test_invalid_effects_preference_is_rejected(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->patch('/efek', ['effects_preference' => 'ultra'])
            ->assertSessionHasErrors('effects_preference');
    }

    public function test_customer_placeholder_pages_render_and_preserve_account_query(): void
    {
        $user = User::factory()->create();
        $account = Account::factory()->create(['workspace_id' => $user->workspace_id]);

        $routes = [
            "/dashboard?akun={$account->id}" => 'Dashboard/Index',
            "/calendar?akun={$account->id}" => 'Calendar/Index',
            "/tugas?akun={$account->id}" => 'Tasks/Index',
            "/report?akun={$account->id}" => 'Reports/Index',
        ];

        foreach ($routes as $url => $component) {
            $this->actingAs($user)
                ->get($url)
                ->assertOk()
                ->assertInertia(fn (AssertableInertia $page) => $page
                    ->component($component)
                    ->where('activeAccountId', $account->id),
                );
        }

        $this->actingAs($user)
            ->get('/pemberitahuan')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('Notifications/Index'));
    }
}

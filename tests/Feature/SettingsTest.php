<?php

namespace Tests\Feature;

use App\Enums\Platform;
use App\Enums\Role;
use App\Models\Account;
use App\Models\Content;
use App\Models\Pillar;
use App\Models\Plan;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class SettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_account_crud_and_archive_preserves_contents(): void
    {
        $pro = Plan::query()->where('code', 'pro')->first() ?? Plan::factory()->create();
        $workspace = Workspace::factory()->create(['plan_id' => $pro->id]);
        $owner = User::factory()->create(['workspace_id' => $workspace->id, 'role' => Role::Owner]);

        $this->actingAs($owner)
            ->post('/accounts', [
                'name' => 'Kopi Senja',
                'platform' => Platform::Instagram->value,
                'color' => '#e8883a',
                'weekly_target' => 3,
                'monthly_target' => 12,
            ])
            ->assertRedirect()
            ->assertSessionHas('success', 'Akun ditambahkan');

        $account = Account::withoutGlobalScope('workspace')
            ->where('workspace_id', $workspace->id)
            ->where('name', 'Kopi Senja')
            ->firstOrFail();

        $this->assertSame(12, $account->monthly_target);

        $this->actingAs($owner)
            ->put("/accounts/{$account->id}", [
                'name' => 'Kopi Senja Official',
                'platform' => Platform::Instagram->value,
                'color' => '#4a86f0',
                'weekly_target' => 5,
                'monthly_target' => 20,
            ])
            ->assertRedirect()
            ->assertSessionHas('success', 'Akun diperbarui');

        $this->assertSame('Kopi Senja Official', $account->fresh()->name);
        $this->assertSame(20, $account->fresh()->monthly_target);

        $content = Content::factory()->create([
            'workspace_id' => $workspace->id,
            'account_id' => $account->id,
        ]);

        $this->actingAs($owner)
            ->post("/accounts/{$account->id}/archive")
            ->assertRedirect()
            ->assertSessionHas('success', 'Akun diarsipkan');

        $this->assertNotNull($account->fresh()->archived_at);
        $this->assertDatabaseHas('contents', ['id' => $content->id]);

        // AccountFilter in header excludes archived accounts
        $this->actingAs($owner)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->has('accounts', 0));
    }

    public function test_starter_plan_enforces_max_accounts_limit_on_server(): void
    {
        $starter = Plan::query()->where('code', 'starter')->first()
            ?? Plan::factory()->starter()->create();
        $workspace = Workspace::factory()->create(['plan_id' => $starter->id]);
        $owner = User::factory()->create(['workspace_id' => $workspace->id, 'role' => Role::Owner]);

        Account::factory()->count(3)->create(['workspace_id' => $workspace->id]);

        $this->actingAs($owner)
            ->post('/accounts', [
                'name' => 'Akun Keempat',
                'platform' => Platform::Instagram->value,
                'color' => '#e8883a',
                'weekly_target' => 2,
                'monthly_target' => 8,
            ])
            ->assertSessionHasErrors([
                'limit' => 'Paket Starter sampai 3 akun. Hubungi admin untuk upgrade ke Pro.',
            ]);

        // Archiving one frees a slot
        $first = Account::withoutGlobalScope('workspace')->where('workspace_id', $workspace->id)->firstOrFail();
        $first->update(['archived_at' => now()]);

        $this->actingAs($owner)
            ->post('/accounts', [
                'name' => 'Akun Pengganti',
                'platform' => Platform::Instagram->value,
                'color' => '#e8883a',
                'weekly_target' => 2,
                'monthly_target' => 8,
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();
    }

    public function test_pillar_crud_unique_per_workspace_and_archive(): void
    {
        $wsA = Workspace::factory()->create();
        $wsB = Workspace::factory()->create();
        $ownerA = User::factory()->create(['workspace_id' => $wsA->id, 'role' => Role::Owner]);
        $ownerB = User::factory()->create(['workspace_id' => $wsB->id, 'role' => Role::Owner]);

        $this->actingAs($ownerA)
            ->post('/pillars', ['name' => 'Edukasi', 'color' => '#4a86f0'])
            ->assertRedirect()
            ->assertSessionHas('success', 'Pilar ditambahkan');

        // Duplicate name in same workspace rejected
        $this->actingAs($ownerA)
            ->post('/pillars', ['name' => 'Edukasi', 'color' => '#e8883a'])
            ->assertSessionHasErrors('name');

        // Same name in different workspace allowed
        $this->actingAs($ownerB)
            ->post('/pillars', ['name' => 'Edukasi', 'color' => '#e8883a'])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $pillarA = Pillar::withoutGlobalScope('workspace')
            ->where('workspace_id', $wsA->id)
            ->where('name', 'Edukasi')
            ->firstOrFail();

        $this->actingAs($ownerA)
            ->put("/pillars/{$pillarA->id}", ['name' => 'Tips & Edukasi', 'color' => '#3fa56a'])
            ->assertRedirect()
            ->assertSessionHas('success', 'Pilar diperbarui');

        $this->assertSame('Tips & Edukasi', $pillarA->fresh()->name);

        // Cross-workspace cannot update or archive
        $this->actingAs($ownerB)
            ->put("/pillars/{$pillarA->id}", ['name' => 'Hack', 'color' => '#3fa56a'])
            ->assertNotFound();

        $this->actingAs($ownerA)
            ->post("/pillars/{$pillarA->id}/archive")
            ->assertRedirect()
            ->assertSessionHas('success', 'Pilar diarsipkan');

        $this->assertNotNull($pillarA->fresh()->archived_at);
    }

    public function test_profile_update_and_password_change_require_current_password(): void
    {
        $user = User::factory()->create([
            'name' => 'Nama Lama',
            'password' => Hash::make('sandi-lama-123'),
        ]);

        $this->actingAs($user)
            ->put('/pengaturan/profil', ['name' => 'Nama Baru'])
            ->assertRedirect()
            ->assertSessionHas('success', 'Profil diperbarui');

        $this->assertSame('Nama Baru', $user->fresh()->name);

        // Wrong current password rejected
        $this->actingAs($user)
            ->put('/pengaturan/sandi', [
                'current_password' => 'salah-banget',
                'password' => 'sandi-baru-123',
                'password_confirmation' => 'sandi-baru-123',
            ])
            ->assertSessionHasErrors('current_password');

        // Correct current password updates password
        $this->actingAs($user)
            ->put('/pengaturan/sandi', [
                'current_password' => 'sandi-lama-123',
                'password' => 'sandi-baru-123',
                'password_confirmation' => 'sandi-baru-123',
            ])
            ->assertRedirect()
            ->assertSessionHas('success', 'Sandi diperbarui');

        $this->assertTrue(Hash::check('sandi-baru-123', $user->fresh()->password));
    }

    public function test_must_change_password_redirects_to_force_password_change_until_updated(): void
    {
        $user = User::factory()->mustChangePassword()->create([
            'password' => Hash::make('sementara123'),
        ]);

        $this->actingAs($user)
            ->get('/dashboard')
            ->assertRedirect('/ganti-sandi');

        $this->actingAs($user)
            ->get('/pengaturan')
            ->assertRedirect('/ganti-sandi');

        $this->actingAs($user)
            ->get('/ganti-sandi')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->component('Auth/ForcePasswordChange'));

        $this->actingAs($user)
            ->post('/ganti-sandi', [
                'password' => 'sandi-aman-baru',
                'password_confirmation' => 'sandi-aman-baru',
            ])
            ->assertRedirect('/dashboard');

        $user->refresh();
        $this->assertFalse($user->must_change_password);
        $this->assertTrue(Hash::check('sandi-aman-baru', $user->password));

        $this->actingAs($user)->get('/dashboard')->assertOk();
    }
}

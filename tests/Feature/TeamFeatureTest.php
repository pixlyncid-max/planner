<?php

namespace Tests\Feature;

use App\Enums\Role;
use App\Models\ActivityLog;
use App\Models\Content;
use App\Models\Plan;
use App\Models\User;
use App\Models\Workspace;
use App\Support\PlanLimits;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class TeamFeatureTest extends TestCase
{
    use RefreshDatabase;

    public function test_quota_includes_extra_member_packs_and_enforces_limit_on_server(): void
    {
        $pro = Plan::query()->where('code', 'pro')->first() ?? Plan::factory()->create();
        $workspace = Workspace::factory()->create([
            'plan_id' => $pro->id,
            'extra_member_packs' => 1,
        ]);

        $limits = app(PlanLimits::class);
        $this->assertSame(10, $limits->memberQuota($workspace));

        // Reset to 0 extra packs -> quota 5
        $workspace->update(['extra_member_packs' => 0]);
        $workspace->refresh();
        $this->assertSame(5, $limits->memberQuota($workspace));

        $owner = User::factory()->create(['workspace_id' => $workspace->id, 'role' => Role::Owner]);
        User::factory()->count(5)->member()->create(['workspace_id' => $workspace->id]);

        $this->actingAs($owner)
            ->post('/team', [
                'name' => 'Anggota Keenam',
                'email' => 'keenam@example.com',
                'password' => 'rahasia123',
            ])
            ->assertSessionHasErrors([
                'limit' => 'Kuota penuh. Tambah paket anggota (kelipatan 5) lewat admin.',
            ]);
    }

    public function test_pro_owner_can_manage_members_with_audit_logs_and_forced_password_change(): void
    {
        $pro = Plan::query()->where('code', 'pro')->first() ?? Plan::factory()->create();
        $workspace = Workspace::factory()->create(['plan_id' => $pro->id]);
        $owner = User::factory()->create(['workspace_id' => $workspace->id, 'role' => Role::Owner]);

        $this->actingAs($owner)
            ->post('/team', [
                'name' => 'Rina Sari',
                'email' => 'rina@example.com',
                'password' => 'SandiAwal123!',
            ])
            ->assertRedirect()
            ->assertSessionHas('success', 'Anggota ditambahkan');

        $member = User::query()->where('email', 'rina@example.com')->firstOrFail();
        $this->assertSame(Role::Member, $member->role);
        $this->assertSame($workspace->id, $member->workspace_id);
        $this->assertTrue($member->must_change_password);
        $this->assertTrue(Hash::check('SandiAwal123!', $member->password));

        // Activity log recorded without password
        $addLog = ActivityLog::query()->where('event', 'team.member_added')->where('subject_id', $member->id)->firstOrFail();
        $this->assertStringNotContainsString('SandiAwal123!', $addLog->description);

        // Update name
        $this->actingAs($owner)
            ->put("/team/{$member->id}", ['name' => 'Rina Wijaya'])
            ->assertRedirect();
        $this->assertSame('Rina Wijaya', $member->fresh()->name);

        // Reset password
        $this->actingAs($owner)
            ->post("/team/{$member->id}/reset-password", ['password' => 'SandiBaru456!'])
            ->assertRedirect();
        $this->assertTrue($member->fresh()->must_change_password);
        $this->assertTrue(Hash::check('SandiBaru456!', $member->fresh()->password));
        $resetLog = ActivityLog::query()->where('event', 'team.password_reset')->where('subject_id', $member->id)->firstOrFail();
        $this->assertStringNotContainsString('SandiBaru456!', $resetLog->description);

        // Deactivate
        $this->actingAs($owner)->post("/team/{$member->id}/toggle-active")->assertRedirect();
        $this->assertFalse($member->fresh()->is_active);
        $this->assertDatabaseHas('activity_logs', ['event' => 'team.member_deactivated', 'subject_id' => $member->id]);

        // Content created by member remains in workspace after member is removed
        $content = Content::factory()->create(['workspace_id' => $workspace->id, 'created_by' => $member->id]);
        $this->actingAs($owner)->delete("/team/{$member->id}")->assertRedirect();
        $this->assertSoftDeleted('users', ['id' => $member->id]);
        $this->assertDatabaseHas('contents', ['id' => $content->id, 'deleted_at' => null]);
        $this->assertDatabaseHas('activity_logs', ['event' => 'team.member_removed', 'subject_id' => $member->id]);
    }

    public function test_email_must_be_unique_across_entire_system(): void
    {
        $pro = Plan::query()->where('code', 'pro')->first() ?? Plan::factory()->create();
        $wsA = Workspace::factory()->create(['plan_id' => $pro->id]);
        $wsB = Workspace::factory()->create(['plan_id' => $pro->id]);

        $ownerA = User::factory()->create(['workspace_id' => $wsA->id, 'role' => Role::Owner]);
        User::factory()->create(['workspace_id' => $wsB->id, 'email' => 'taken@example.com']);

        $this->actingAs($ownerA)
            ->post('/team', [
                'name' => 'Duplikat',
                'email' => 'taken@example.com',
                'password' => 'password123',
            ])
            ->assertSessionHasErrors('email');
    }

    public function test_starter_owner_member_and_other_workspace_cannot_manage_team(): void
    {
        $starter = Plan::query()->where('code', 'starter')->first() ?? Plan::factory()->starter()->create();
        $pro = Plan::query()->where('code', 'pro')->first() ?? Plan::factory()->create();

        $wsStarter = Workspace::factory()->create(['plan_id' => $starter->id]);
        $starterOwner = User::factory()->create(['workspace_id' => $wsStarter->id, 'role' => Role::Owner]);

        $wsProA = Workspace::factory()->create(['plan_id' => $pro->id]);
        $proOwnerA = User::factory()->create(['workspace_id' => $wsProA->id, 'role' => Role::Owner]);
        $memberA = User::factory()->member()->create(['workspace_id' => $wsProA->id]);

        $wsProB = Workspace::factory()->create(['plan_id' => $pro->id]);
        $proOwnerB = User::factory()->create(['workspace_id' => $wsProB->id, 'role' => Role::Owner]);

        // Starter owner denied and canManageTeam is false
        $this->actingAs($starterOwner)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->where('subscription.canManageTeam', false));
        $this->actingAs($starterOwner)->get('/tim')->assertForbidden();
        $this->actingAs($starterOwner)->post('/team', [
            'name' => 'X',
            'email' => 'x@example.com',
            'password' => 'password123',
        ])->assertForbidden();

        // Member denied
        $this->actingAs($memberA)->get('/tim')->assertForbidden();
        $this->actingAs($memberA)->post('/team', [
            'name' => 'X',
            'email' => 'x@example.com',
            'password' => 'password123',
        ])->assertForbidden();

        // Pro Owner A sees canManageTeam = true
        $this->actingAs($proOwnerA)
            ->get('/tim')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Team/Index')
                ->where('subscription.canManageTeam', true),
            );

        // Pro Owner B cannot manage Member A
        $this->actingAs($proOwnerB)->put("/team/{$memberA->id}", ['name' => 'Hack'])->assertNotFound();
        $this->actingAs($proOwnerB)->post("/team/{$memberA->id}/reset-password", ['password' => 'hack12345'])->assertNotFound();
        $this->actingAs($proOwnerB)->delete("/team/{$memberA->id}")->assertNotFound();
    }

    public function test_new_member_must_change_password_on_first_login(): void
    {
        $pro = Plan::query()->where('code', 'pro')->first() ?? Plan::factory()->create();
        $workspace = Workspace::factory()->create(['plan_id' => $pro->id]);
        $member = User::factory()->member()->mustChangePassword()->create([
            'workspace_id' => $workspace->id,
            'email' => 'baru@example.com',
            'password' => 'SandiAwal123!',
        ]);

        $this->post('/login', [
            'email' => 'baru@example.com',
            'password' => 'SandiAwal123!',
        ])->assertRedirect();

        $this->actingAs($member)->get('/dashboard')->assertRedirect('/ganti-sandi');
    }
}

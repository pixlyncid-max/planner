<?php

namespace Tests\Feature;

use App\Enums\Platform;
use App\Models\ActivityLog;
use App\Models\ImpersonationLog;
use App\Models\Plan;
use App\Models\User;
use App\Support\ActivityLogger;
use App\Support\Palette;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class ImpersonationAndActivityLogTest extends TestCase
{
    use RefreshDatabase;

    public function test_only_admin_can_impersonate_and_cannot_impersonate_another_admin(): void
    {
        $adminA = User::factory()->admin()->create();
        $adminB = User::factory()->admin()->create();
        $customer = User::factory()->create();

        // Non-admin cannot impersonate
        $this->actingAs($customer)
            ->post("/admin/users/{$customer->id}/impersonate", [
                'reason' => 'Alasan yang cukup panjang',
                'mode' => 'read_only',
            ])
            ->assertForbidden();

        // Admin cannot impersonate another admin
        $this->actingAs($adminA)
            ->post("/admin/users/{$adminB->id}/impersonate", [
                'reason' => 'Alasan yang cukup panjang',
                'mode' => 'read_only',
            ])
            ->assertForbidden();

        // Reason < 10 chars is rejected
        $this->actingAs($adminA)
            ->post("/admin/users/{$customer->id}/impersonate", [
                'reason' => 'pendek',
                'mode' => 'read_only',
            ])
            ->assertSessionHasErrors('reason');
    }

    public function test_read_only_impersonation_blocks_all_writes_and_sensitive_actions(): void
    {
        $admin = User::factory()->admin()->create(['name' => 'Super Admin']);
        $customer = User::factory()->create(['name' => 'Rina Pemilik']);

        $this->actingAs($admin)
            ->post("/admin/users/{$customer->id}/impersonate", [
                'reason' => 'Bantu cek tampilan dashboard pelanggan',
                'mode' => 'read_only',
            ])
            ->assertRedirect('/dashboard');

        $this->assertAuthenticatedAs($customer);
        $this->assertDatabaseHas('impersonation_logs', [
            'admin_id' => $admin->id,
            'target_user_id' => $customer->id,
            'mode' => 'read_only',
            'ended_by' => null,
        ]);

        // Read allowed and shares impersonation banner data
        $this->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('impersonation.mode', 'read_only')
                ->where('impersonation.targetName', 'Rina Pemilik'),
            );

        // Normal write rejected in read_only mode
        $this->post('/accounts', [
            'name' => 'Akun Baru',
            'platform' => Platform::Instagram->value,
            'color' => '#3B82F6',
            'weekly_target' => 3,
        ])->assertForbidden();

        // Sensitive actions rejected
        $this->put('/pengaturan/profil', ['name' => 'Baru', 'email' => 'baru@example.com'])->assertForbidden();
        $this->put('/pengaturan/sandi', [])->assertForbidden();
        $this->get('/data/export/json')->assertForbidden();
        $this->get('/tim')->assertForbidden();

        // Stop impersonation restores admin session
        $this->post('/impersonate/stop')->assertRedirect('/admin/users');
        $this->assertAuthenticatedAs($admin);

        $log = ImpersonationLog::query()->firstOrFail();
        $this->assertNotNull($log->ended_at);
        $this->assertSame('manual', $log->ended_by);
    }

    public function test_can_edit_impersonation_allows_normal_writes_records_impersonator_and_blocks_sensitive_actions(): void
    {
        $proPlan = Plan::factory()->create([
            'code' => 'pro',
            'name' => 'Pro',
            'max_accounts' => 25,
            'max_contents' => 5000,
            'included_members' => 5,
            'can_add_members' => true,
            'member_pack_size' => 5,
            'sort_order' => 2,
            'is_active' => true,
        ]);

        $admin = User::factory()->admin()->create(['name' => 'Admin Bantu']);
        $customer = User::factory()->create(['name' => 'Owner Pro']);
        $customer->workspace->update(['plan_id' => $proPlan->id]);

        $this->actingAs($admin)
            ->post("/admin/users/{$customer->id}/impersonate", [
                'reason' => 'Bantu membuat pilar dan akun awal',
                'mode' => 'can_edit',
            ])
            ->assertRedirect('/dashboard');

        // Normal write allowed in can_edit mode
        $this->post('/pillars', [
            'name' => 'Pilar Baru',
            'color' => Palette::ACCOUNT_COLORS[0],
        ])->assertRedirect()->assertSessionHasNoErrors();

        $this->assertDatabaseHas('pillars', [
            'workspace_id' => $customer->workspace_id,
            'name' => 'Pilar Baru',
        ]);

        // Sensitive actions STILL blocked in can_edit mode
        $this->put('/pengaturan/profil', ['name' => 'Hack', 'email' => 'hack@example.com'])->assertForbidden();
        $this->put('/pengaturan/sandi', ['current_password' => 'x', 'password' => '12345678', 'password_confirmation' => '12345678'])->assertForbidden();
        $this->post('/team', ['name' => 'Anggota', 'email' => 'a@b.com', 'password' => '12345678'])->assertForbidden();
        $this->get('/data/export/json')->assertForbidden();
        $this->get('/data/export/csv')->assertForbidden();
        $this->delete("/admin/users/{$customer->id}")->assertForbidden();

        // Impersonation logs + activity logs have impersonator_id
        $this->assertDatabaseHas('activity_logs', [
            'workspace_id' => $customer->workspace_id,
            'impersonator_id' => $admin->id,
            'event' => 'impersonation.started',
        ]);

        $this->post('/impersonate/stop')->assertRedirect('/admin/users');
        $this->assertDatabaseHas('activity_logs', [
            'workspace_id' => $customer->workspace_id,
            'impersonator_id' => $admin->id,
            'event' => 'impersonation.ended',
        ]);
    }

    public function test_impersonation_expires_automatically_after_30_minutes_of_inactivity(): void
    {
        CarbonImmutable::setTestNow('2026-12-10 10:00:00');
        try {
            $admin = User::factory()->admin()->create();
            $customer = User::factory()->create();

            $this->actingAs($admin)
                ->post("/admin/users/{$customer->id}/impersonate", [
                    'reason' => 'Memeriksa masalah kalender konten',
                    'mode' => 'read_only',
                ])
                ->assertRedirect('/dashboard');

            // Advance 31 minutes without activity
            CarbonImmutable::setTestNow('2026-12-10 10:31:00');

            $this->get('/dashboard')->assertRedirect('/admin/users');
            $this->assertAuthenticatedAs($admin);

            $log = ImpersonationLog::query()->firstOrFail();
            $this->assertSame('timeout', $log->ended_by);
            $this->assertNotNull($log->ended_at);
        } finally {
            CarbonImmutable::setTestNow();
        }
    }

    public function test_activity_logger_records_auth_events_and_strips_sensitive_credentials(): void
    {
        $user = User::factory()->create([
            'email' => 'rina@example.com',
            'password' => 'secret123',
        ]);

        // Failed login
        $this->post('/login', [
            'email' => 'rina@example.com',
            'password' => 'wrong-pass',
        ])->assertSessionHasErrors('email');

        $failedLog = ActivityLog::query()->where('event', 'auth.login_failed')->firstOrFail();
        $this->assertStringNotContainsString('wrong-pass', json_encode($failedLog->properties ?? []));

        // Successful login
        $this->post('/login', [
            'email' => 'rina@example.com',
            'password' => 'secret123',
        ])->assertRedirect();

        $this->assertDatabaseHas('activity_logs', [
            'user_id' => $user->id,
            'event' => 'auth.login',
        ]);

        // Direct ActivityLogger sanitization check
        app(ActivityLogger::class)->log(
            workspaceId: $user->workspace_id,
            actor: $user,
            event: 'test.sanitized',
            description: 'Uji sanitasi',
            properties: [
                'safe' => 'ok',
                'password' => 'rahasia-123',
                'nested' => ['token' => 'secret-token', 'other' => 'visible'],
            ],
        );

        $sanitizedLog = ActivityLog::query()->where('event', 'test.sanitized')->firstOrFail();
        $this->assertArrayNotHasKey('password', $sanitizedLog->properties);
        $this->assertArrayNotHasKey('token', $sanitizedLog->properties['nested']);
        $this->assertSame('ok', $sanitizedLog->properties['safe']);

        // Admin activity logs page & detail page
        $admin = User::factory()->admin()->create();
        $this->actingAs($user)->get('/admin/activity-logs')->assertForbidden();
        $this->actingAs($admin)->get('/admin/activity-logs')->assertOk();
        $this->actingAs($admin)->get("/admin/activity-logs/{$user->workspace_id}")->assertOk();
    }

    public function test_failed_redeem_code_logs_only_last_four_characters(): void
    {
        $this->post('/daftar/cek-kode', [
            'code' => 'CP-TEST-1234-ABCD',
        ])->assertSessionHasErrors('code');

        $log = ActivityLog::query()->where('event', 'token.check_failed')->firstOrFail();
        $this->assertSame('ABCD', $log->properties['code_suffix'] ?? null);
        $this->assertStringNotContainsString('CP-TEST-1234-ABCD', json_encode($log->properties ?? []));
        $this->assertStringNotContainsString('TEST', json_encode($log->properties ?? []));
    }
}

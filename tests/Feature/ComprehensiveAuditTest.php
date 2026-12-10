<?php

namespace Tests\Feature;

use App\Enums\ContentStatus;
use App\Enums\PlanCode;
use App\Enums\Platform;
use App\Enums\Role;
use App\Enums\TaskStatus;
use App\Models\Account;
use App\Models\Content;
use App\Models\Pillar;
use App\Models\Plan;
use App\Models\Report;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class ComprehensiveAuditTest extends TestCase
{
    use RefreshDatabase;

    public function test_role_x_route_access_matrix_and_security_headers(): void
    {
        $proPlan = Plan::query()->where('code', PlanCode::Pro->value)->first()
            ?? Plan::factory()->create([
                'code' => PlanCode::Pro,
                'name' => 'Pro',
                'max_accounts' => 25,
                'max_contents' => 5000,
                'included_members' => 5,
                'can_add_members' => true,
                'member_pack_size' => 5,
                'sort_order' => 2,
                'is_active' => true,
            ]);

        $admin = User::factory()->admin()->create();
        $owner = User::factory()->create(['role' => Role::Owner]);
        $owner->workspace->update(['plan_id' => $proPlan->id]);
        $member = User::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'role' => Role::Member,
        ]);

        $adminRoutes = [
            '/admin/users',
            '/admin/payments',
            '/admin/plans',
            '/admin/coupons',
            '/admin/summary',
            '/admin/announcements',
            '/admin/activity-logs',
            '/admin/settings',
        ];

        foreach ($adminRoutes as $route) {
            auth()->guard('web')->logout();
            $this->get($route)->assertRedirect('/login');
            $this->actingAs($owner)->get($route)->assertForbidden();
            $this->actingAs($member)->get($route)->assertForbidden();
            $this->actingAs($admin)->get($route)
                ->assertOk()
                ->assertHeader('X-Content-Type-Options', 'nosniff')
                ->assertHeader('X-Frame-Options', 'SAMEORIGIN');
        }

        $customerRoutes = [
            '/dashboard',
            '/konten',
            '/calendar',
            '/tugas',
            '/report',
            '/pengaturan',
            '/pemberitahuan',
        ];

        foreach ($customerRoutes as $route) {
            auth()->guard('web')->logout();
            $this->get($route)->assertRedirect('/login');
            $this->actingAs($admin)->get($route)->assertRedirect('/admin/users');
            $this->actingAs($owner)->get($route)->assertOk();
            $this->actingAs($member)->get($route)->assertOk();
        }

        $ownerOnlyRoutes = [
            '/tim',
            '/data/export/json',
            '/data/export/csv',
        ];

        foreach ($ownerOnlyRoutes as $route) {
            auth()->guard('web')->logout();
            $this->get($route)->assertRedirect('/login');
            $this->actingAs($member)->get($route)->assertForbidden();
            $this->actingAs($owner)->get($route)->assertOk();
        }
    }

    public function test_cross_workspace_isolation_across_all_resource_endpoints(): void
    {
        $ownerA = User::factory()->create();
        $ownerB = User::factory()->create();

        $accountB = Account::factory()->create(['workspace_id' => $ownerB->workspace_id]);
        $pillarB = Pillar::factory()->create(['workspace_id' => $ownerB->workspace_id]);
        $contentB = Content::factory()->create([
            'workspace_id' => $ownerB->workspace_id,
            'account_id' => $accountB->id,
        ]);
        $taskB = Task::factory()->create([
            'workspace_id' => $ownerB->workspace_id,
            'account_id' => $accountB->id,
            'status' => TaskStatus::NotStarted,
        ]);
        $reportB = Report::factory()->create([
            'workspace_id' => $ownerB->workspace_id,
            'account_id' => $accountB->id,
        ]);
        $memberB = User::factory()->create([
            'workspace_id' => $ownerB->workspace_id,
            'role' => Role::Member,
        ]);

        // Every cross-workspace attempt by ownerA must return 403 or 404
        $responses = [
            $this->actingAs($ownerA)->put("/accounts/{$accountB->id}", ['name' => 'Hack', 'platform' => Platform::Instagram->value, 'color' => '#e8883a', 'weekly_target' => 1, 'monthly_target' => 4]),
            $this->actingAs($ownerA)->post("/accounts/{$accountB->id}/archive"),
            $this->actingAs($ownerA)->put("/pillars/{$pillarB->id}", ['name' => 'Hack', 'color' => '#e8883a']),
            $this->actingAs($ownerA)->post("/pillars/{$pillarB->id}/archive"),
            $this->actingAs($ownerA)->put("/contents/{$contentB->id}", ['title' => 'Hack', 'account_id' => $accountB->id, 'content_type' => 'reels', 'status' => 'idea']),
            $this->actingAs($ownerA)->delete("/contents/{$contentB->id}"),
            $this->actingAs($ownerA)->patch("/contents/{$contentB->id}/move", ['status' => ContentStatus::Production->value, 'board_position' => 1]),
            $this->actingAs($ownerA)->patch("/contents/{$contentB->id}/reschedule", ['publish_date' => '2026-12-20']),
            $this->actingAs($ownerA)->post("/contents/{$contentB->id}/duplicate"),
            $this->actingAs($ownerA)->put("/tasks/{$taskB->id}", ['title' => 'Hack', 'status' => 'todo', 'start_date' => '2026-12-10', 'end_date' => '2026-12-12']),
            $this->actingAs($ownerA)->patch("/tasks/{$taskB->id}/toggle-done"),
            $this->actingAs($ownerA)->delete("/tasks/{$taskB->id}"),
            $this->actingAs($ownerA)->put("/reports/{$reportB->id}", ['title' => 'Hack', 'posted_date' => '2026-12-10', 'account_id' => $accountB->id]),
            $this->actingAs($ownerA)->delete("/reports/{$reportB->id}"),
            $this->actingAs($ownerA)->put("/team/{$memberB->id}", ['name' => 'Hack']),
            $this->actingAs($ownerA)->delete("/team/{$memberB->id}"),
        ];

        foreach ($responses as $response) {
            $this->assertContains($response->getStatusCode(), [403, 404]);
        }
    }

    public function test_content_urls_only_allow_http_and_https(): void
    {
        $owner = User::factory()->create();
        $account = Account::factory()->create(['workspace_id' => $owner->workspace_id]);

        $this->actingAs($owner)->post('/contents', [
            'account_id' => $account->id,
            'title' => 'Test XSS URL',
            'content_type' => 'reels',
            'status' => 'idea',
            'reference_url' => 'javascript:alert(1)',
            'brief_url' => 'ftp://example.com/file',
        ])->assertSessionHasErrors(['reference_url', 'brief_url']);

        $this->actingAs($owner)->post('/contents', [
            'account_id' => $account->id,
            'title' => 'Test Valid URL',
            'content_type' => 'reels',
            'status' => 'idea',
            'reference_url' => 'https://example.com/ref',
        ])->assertRedirect()->assertSessionHasNoErrors();
    }

    public function test_5000_contents_and_3000_reports_render_without_n_plus_one(): void
    {
        $owner = User::factory()->create();
        $account = Account::factory()->create(['workspace_id' => $owner->workspace_id]);
        $pillar = Pillar::factory()->create(['workspace_id' => $owner->workspace_id]);

        $now = now()->toDateTimeString();
        $contentRows = [];
        for ($i = 1; $i <= 5000; $i++) {
            $contentRows[] = [
                'workspace_id' => $owner->workspace_id,
                'user_id' => $owner->id,
                'account_id' => $account->id,
                'pillar_id' => $pillar->id,
                'title' => "Konten #{$i}",
                'format' => 'reels',
                'content_type' => 'reels',
                'status' => 'idea',
                'publish_date' => '2026-12-10',
                'board_position' => $i,
                'created_by' => $owner->id,
                'updated_by' => $owner->id,
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }
        foreach (array_chunk($contentRows, 500) as $chunk) {
            DB::table('contents')->insert($chunk);
        }

        $reportRows = [];
        for ($i = 1; $i <= 3000; $i++) {
            $reportRows[] = [
                'workspace_id' => $owner->workspace_id,
                'account_id' => $account->id,
                'pillar_id' => $pillar->id,
                'title' => "Report #{$i}",
                'posted_date' => '2026-12-05',
                'impressions' => 1000,
                'reach' => 800,
                'likes' => 40,
                'comments' => 5,
                'shares' => 3,
                'saves' => 2,
                'engagement_rate' => 6.25,
                'created_by' => $owner->id,
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }
        foreach (array_chunk($reportRows, 500) as $chunk) {
            DB::table('reports')->insert($chunk);
        }

        $endpoints = [
            '/konten?tampilan=tabel' => 25,
            '/konten?tampilan=papan' => 25,
            '/calendar?bulan=2026-12' => 25,
            '/dashboard' => 30,
            '/report' => 25,
        ];

        foreach ($endpoints as $url => $maxQueries) {
            DB::flushQueryLog();
            DB::enableQueryLog();
            $this->actingAs($owner)->get($url)->assertOk();
            $queryCount = count(DB::getQueryLog());
            DB::disableQueryLog();

            $this->assertLessThanOrEqual(
                $maxQueries,
                $queryCount,
                "Expected <= {$maxQueries} queries for {$url} with 5000 contents & 3000 reports, got {$queryCount}.",
            );
        }
    }
}

<?php

namespace Tests\Feature;

use App\Enums\ContentStatus;
use App\Models\Account;
use App\Models\Content;
use App\Models\Pillar;
use App\Models\Report;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class ReportFeatureTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_report_crud_auto_calculates_engagement_and_copies_pillar_from_content(): void
    {
        $owner = User::factory()->create();
        $account = Account::factory()->create(['workspace_id' => $owner->workspace_id]);
        $pillar = Pillar::factory()->create(['workspace_id' => $owner->workspace_id, 'name' => 'Edukasi']);
        $content = Content::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'account_id' => $account->id,
            'pillar_id' => $pillar->id,
            'status' => ContentStatus::Published,
            'title' => 'Tips Kopi',
        ]);

        // Store without explicit pillar_id: copied from content
        $this->actingAs($owner)
            ->post('/reports', [
                'posted_date' => '2026-12-08',
                'title' => 'Tips Kopi',
                'account_id' => $account->id,
                'content_id' => $content->id,
                'reach' => 1000,
                'impressions' => 1500,
                'likes' => 60,
                'comments' => 15,
                'shares' => 5,
                'saves' => 20,
            ])
            ->assertRedirect()
            ->assertSessionHas('success', 'Report disimpan');

        $report = Report::withoutGlobalScope('workspace')
            ->where('content_id', $content->id)
            ->firstOrFail();

        $this->assertSame($pillar->id, $report->pillar_id);
        $this->assertSame(10.0, (float) $report->engagement_rate);

        // Posting again for the same content_id updates the existing report instead of creating duplicate
        $this->actingAs($owner)
            ->post('/reports', [
                'posted_date' => '2026-12-09',
                'title' => 'Tips Kopi (Updated)',
                'account_id' => $account->id,
                'content_id' => $content->id,
                'reach' => 2000,
                'likes' => 100,
                'comments' => 0,
                'shares' => 0,
                'saves' => 0,
            ])
            ->assertRedirect();

        $this->assertSame(1, Report::withoutGlobalScope('workspace')->where('content_id', $content->id)->count());
        $this->assertSame(5.0, (float) $report->fresh()->engagement_rate);

        // Update via PUT
        $this->actingAs($owner)
            ->put("/reports/{$report->id}", [
                'posted_date' => '2026-12-09',
                'title' => 'Tips Kopi Final',
                'account_id' => $account->id,
                'content_id' => $content->id,
                'reach' => 0,
                'impressions' => 1000,
                'likes' => 40,
            ])
            ->assertRedirect();

        $this->assertSame(4.0, (float) $report->fresh()->engagement_rate);

        // Delete
        $this->actingAs($owner)
            ->delete("/reports/{$report->id}")
            ->assertRedirect()
            ->assertSessionHas('success', 'Report dihapus');

        $this->assertDatabaseMissing('reports', ['id' => $report->id]);
    }

    public function test_report_index_aggregates_by_period_and_account_and_supports_content_prefill(): void
    {
        Carbon::setTestNow(Carbon::create(2026, 12, 10, 12, 0, 0, 'Asia/Jakarta'));

        $owner = User::factory()->create();
        $accountA = Account::factory()->create(['workspace_id' => $owner->workspace_id, 'name' => 'Akun A']);
        $accountB = Account::factory()->create(['workspace_id' => $owner->workspace_id, 'name' => 'Akun B']);
        $published = Content::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'account_id' => $accountA->id,
            'status' => ContentStatus::Published,
        ]);

        // Inside 7 days
        Report::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'account_id' => $accountA->id,
            'posted_date' => '2026-12-09',
            'reach' => 1000,
            'likes' => 50,
            'comments' => 10,
            'shares' => 0,
            'saves' => 0,
            'engagement_rate' => 6.0,
        ]);
        // Inside 30 days, outside 7 days
        Report::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'account_id' => $accountB->id,
            'posted_date' => '2026-11-25',
            'reach' => 2000,
            'likes' => 80,
            'comments' => 20,
            'shares' => 0,
            'saves' => 0,
            'engagement_rate' => 5.0,
        ]);

        // 7-day window
        $this->actingAs($owner)
            ->get("/report?periode=7&konten={$published->id}")
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Reports/Index')
                ->where('selectedContentId', $published->id)
                ->where('summary.totalReports', 1)
                ->where('summary.totalReach', 1000)
                ->where('summary.totalInteractions', 60)
                ->has('accountComparison', 1),
            );

        // 30-day window filtered to accountB
        $this->actingAs($owner)
            ->get("/report?periode=30&akun={$accountB->id}")
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('summary.totalReports', 1)
                ->where('summary.totalReach', 2000)
                ->has('accountComparison', 0),
            );
    }

    public function test_report_enforces_workspace_isolation(): void
    {
        $ownerA = User::factory()->create();
        $ownerB = User::factory()->create();
        $accountB = Account::factory()->create(['workspace_id' => $ownerB->workspace_id]);
        $reportB = Report::factory()->create([
            'workspace_id' => $ownerB->workspace_id,
            'account_id' => $accountB->id,
        ]);

        $this->actingAs($ownerA)
            ->post('/reports', [
                'posted_date' => '2026-12-10',
                'title' => 'Cross Tenant',
                'account_id' => $accountB->id,
            ])
            ->assertSessionHasErrors('account_id');

        $this->actingAs($ownerA)
            ->delete("/reports/{$reportB->id}")
            ->assertNotFound();
    }
}

<?php

namespace Tests\Feature;

use App\Enums\ContentStatus;
use App\Features\Dashboard\Queries\ContentStatusSummaryQuery;
use App\Features\Dashboard\Queries\PerformanceTrendQuery;
use App\Features\Dashboard\Queries\TargetProgressQuery;
use App\Features\Dashboard\Queries\TopWorstReportsQuery;
use App\Models\Account;
use App\Models\Content;
use App\Models\Report;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class DashboardFeatureTest extends TestCase
{
    use RefreshDatabase;

    public function test_content_status_summary_query_filters_by_account(): void
    {
        $owner = User::factory()->create();
        $accountA = Account::factory()->create(['workspace_id' => $owner->workspace_id]);
        $accountB = Account::factory()->create(['workspace_id' => $owner->workspace_id]);

        Content::factory()->create(['workspace_id' => $owner->workspace_id, 'account_id' => $accountA->id, 'status' => ContentStatus::Idea]);
        Content::factory()->create(['workspace_id' => $owner->workspace_id, 'account_id' => $accountA->id, 'status' => ContentStatus::Published]);
        Content::factory()->create(['workspace_id' => $owner->workspace_id, 'account_id' => $accountB->id, 'status' => ContentStatus::Idea]);

        $this->actingAs($owner);

        $all = app(ContentStatusSummaryQuery::class)->execute(null);
        $this->assertSame(3, $all['total']);

        $onlyA = app(ContentStatusSummaryQuery::class)->execute($accountA->id);
        $this->assertSame(2, $onlyA['total']);
    }

    public function test_target_progress_query_respects_week_month_boundaries_and_statuses(): void
    {
        $ref = CarbonImmutable::create(2026, 12, 10, 12, 0, 0, 'Asia/Jakarta'); // Thursday
        $owner = User::factory()->create();
        $accountA = Account::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'weekly_target' => 3,
            'monthly_target' => 10,
        ]);
        Account::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'weekly_target' => 0,
            'monthly_target' => 0,
        ]);

        // In week (Mon Dec 7 - Sun Dec 13) & in Dec month
        Content::factory()->create(['workspace_id' => $owner->workspace_id, 'account_id' => $accountA->id, 'status' => ContentStatus::Scheduled, 'publish_at' => '2026-12-07 08:00:00']);
        Content::factory()->create(['workspace_id' => $owner->workspace_id, 'account_id' => $accountA->id, 'status' => ContentStatus::Published, 'publish_at' => '2026-12-13 20:00:00']);
        // Outside week, inside Dec month
        Content::factory()->create(['workspace_id' => $owner->workspace_id, 'account_id' => $accountA->id, 'status' => ContentStatus::Published, 'publish_at' => '2026-12-02 10:00:00']);
        // Draft/Idea (not counted) & unscheduled (not counted)
        Content::factory()->create(['workspace_id' => $owner->workspace_id, 'account_id' => $accountA->id, 'status' => ContentStatus::Idea, 'publish_at' => '2026-12-10 10:00:00']);
        Content::factory()->create(['workspace_id' => $owner->workspace_id, 'account_id' => $accountA->id, 'status' => ContentStatus::Scheduled, 'publish_at' => null]);

        $this->actingAs($owner);

        $allMode = app(TargetProgressQuery::class)->execute(null, $ref);
        $this->assertSame('all', $allMode['mode']);
        $this->assertCount(1, $allMode['rows']); // Only account with target > 0
        $this->assertSame(2, $allMode['rows'][0]['weeklyCount']);
        $this->assertSame(3, $allMode['rows'][0]['monthlyCount']);

        $singleMode = app(TargetProgressQuery::class)->execute($accountA->id, $ref);
        $this->assertSame('single', $singleMode['mode']);
        $this->assertSame(2, $singleMode['single']['weeklyCount']);
        $this->assertSame(3, $singleMode['single']['monthlyCount']);
    }

    public function test_performance_trend_and_top_worst_queries_and_no_n_plus_one(): void
    {
        $ref = CarbonImmutable::create(2026, 12, 10, 12, 0, 0, 'Asia/Jakarta');
        $owner = User::factory()->create();
        $account = Account::factory()->create(['workspace_id' => $owner->workspace_id]);

        // Previous 7-day window (Nov 27 - Dec 3): reach 1000
        Report::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'account_id' => $account->id,
            'posted_date' => '2026-12-01',
            'reach' => 1000,
            'engagement_rate' => 2.5,
        ]);

        // Current 7-day window (Dec 4 - Dec 10): 6 reports (total reach 1500 -> +50% vs 1000)
        foreach ([1.2, 3.4, 5.6, 7.8, 9.1, 11.5] as $idx => $er) {
            Report::factory()->create([
                'workspace_id' => $owner->workspace_id,
                'account_id' => $account->id,
                'title' => "Report {$idx}",
                'posted_date' => '2026-12-0'.(4 + $idx),
                'reach' => 250,
                'engagement_rate' => $er,
            ]);
        }

        // Report with null engagement_rate (excluded from engagement_rate ranking)
        Report::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'account_id' => $account->id,
            'title' => 'No ER',
            'posted_date' => '2026-12-10',
            'reach' => null,
            'engagement_rate' => null,
        ]);

        $this->actingAs($owner);

        $trend = app(PerformanceTrendQuery::class)->execute(7, 'reach', null, $ref);
        $this->assertTrue($trend['hasData']);
        $this->assertSame('+50% dari 7 hari lalu', $trend['comparisonLabel']);

        DB::enableQueryLog();
        DB::flushQueryLog();
        $ranking = app(TopWorstReportsQuery::class)->execute(7, 'engagement_rate', null, $ref);
        $queries = DB::getQueryLog();
        DB::disableQueryLog();

        $this->assertCount(5, $ranking['best']);
        $this->assertCount(5, $ranking['worst']);
        $this->assertSame(11.5, $ranking['best'][0]['value']);
        $this->assertSame(1.2, $ranking['worst'][0]['value']);
        $this->assertLessThanOrEqual(5, count($queries));
    }

    public function test_dashboard_endpoint_respects_filters_onboarding_and_workspace_isolation(): void
    {
        $ownerA = User::factory()->create();
        $ownerB = User::factory()->create();

        // Owner A is new workspace
        $this->actingAs($ownerA)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Dashboard/Index')
                ->where('isNewWorkspace', true)
                ->where('statusSummary.total', 0),
            );

        // Owner B has data that must never leak to Owner A
        $accountB = Account::factory()->create(['workspace_id' => $ownerB->workspace_id]);
        Content::factory()->create(['workspace_id' => $ownerB->workspace_id, 'account_id' => $accountB->id]);
        Report::factory()->create(['workspace_id' => $ownerB->workspace_id, 'account_id' => $accountB->id]);

        $this->actingAs($ownerA)
            ->get("/dashboard?akun={$accountB->id}")
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('activeAccountId', null)
                ->where('statusSummary.total', 0)
                ->where('performanceTrend.hasData', false),
            );
    }
}

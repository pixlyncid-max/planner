<?php

namespace Tests\Feature;

use App\Enums\ContentStatus;
use App\Models\Account;
use App\Models\Content;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class CalendarPageFeatureTest extends TestCase
{
    use RefreshDatabase;

    public function test_calendar_returns_visible_range_unscheduled_and_accurate_month_summary(): void
    {
        $owner = User::factory()->create();
        $account = Account::factory()->create(['workspace_id' => $owner->workspace_id]);

        // Inside Dec 2026
        Content::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'account_id' => $account->id,
            'title' => 'Dec Idea',
            'status' => ContentStatus::Idea,
            'publish_at' => '2026-12-05 10:00:00',
        ]);
        Content::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'account_id' => $account->id,
            'title' => 'Dec Published',
            'status' => ContentStatus::Published,
            'publish_at' => '2026-12-20 14:00:00',
        ]);
        // Visible in Dec 2026 grid (Jan 1 2027 is Friday of Dec's last week), but NOT counted in Dec monthSummary
        Content::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'account_id' => $account->id,
            'title' => 'Jan Overlap',
            'status' => ContentStatus::Scheduled,
            'publish_at' => '2027-01-01 09:00:00',
        ]);
        // Outside visible grid
        Content::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'account_id' => $account->id,
            'title' => 'Feb Far',
            'status' => ContentStatus::Idea,
            'publish_at' => '2027-02-15 09:00:00',
        ]);
        // Unscheduled
        Content::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'account_id' => $account->id,
            'title' => 'Unscheduled Item',
            'status' => ContentStatus::Idea,
            'publish_at' => null,
        ]);

        $this->actingAs($owner)
            ->get('/calendar?bulan=2026-12')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Calendar/Index')
                ->where('activeMonth', '2026-12')
                ->has('contents', 3)
                ->has('unscheduledContents', 1)
                ->where('unscheduledContents.0.title', 'Unscheduled Item')
                ->where('monthSummary.total', 2),
            );
    }

    public function test_calendar_filters_by_account_and_multiple_statuses(): void
    {
        $owner = User::factory()->create();
        $accountA = Account::factory()->create(['workspace_id' => $owner->workspace_id, 'name' => 'Akun A']);
        $accountB = Account::factory()->create(['workspace_id' => $owner->workspace_id, 'name' => 'Akun B']);

        Content::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'account_id' => $accountA->id,
            'title' => 'A Idea',
            'status' => ContentStatus::Idea,
            'publish_at' => '2026-12-03 10:00:00',
        ]);
        Content::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'account_id' => $accountA->id,
            'title' => 'A Review',
            'status' => ContentStatus::Review,
            'publish_at' => '2026-12-04 10:00:00',
        ]);
        Content::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'account_id' => $accountA->id,
            'title' => 'A Published',
            'status' => ContentStatus::Published,
            'publish_at' => '2026-12-05 10:00:00',
        ]);
        Content::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'account_id' => $accountB->id,
            'title' => 'B Idea',
            'status' => ContentStatus::Idea,
            'publish_at' => '2026-12-06 10:00:00',
        ]);

        $this->actingAs($owner)
            ->get("/calendar?bulan=2026-12&akun={$accountA->id}&status=idea,published")
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('activeAccountId', $accountA->id)
                ->where('activeStatuses', ['idea', 'published'])
                ->has('contents', 2)
                ->where('monthSummary.total', 2),
            );
    }

    public function test_calendar_reschedule_persists_and_enforces_workspace_isolation(): void
    {
        $ownerA = User::factory()->create();
        $ownerB = User::factory()->create();
        $accountB = Account::factory()->create(['workspace_id' => $ownerB->workspace_id]);
        $contentB = Content::factory()->create([
            'workspace_id' => $ownerB->workspace_id,
            'account_id' => $accountB->id,
            'publish_at' => null,
        ]);

        $this->actingAs($ownerA)
            ->patch("/contents/{$contentB->id}/reschedule", ['publish_at' => '2026-12-15'])
            ->assertNotFound();

        $this->actingAs($ownerB)
            ->patch("/contents/{$contentB->id}/reschedule", ['publish_at' => '2026-12-15'])
            ->assertRedirect();

        $contentB->refresh();
        $this->assertSame('2026-12-15', $contentB->publish_at?->format('Y-m-d'));
        $this->assertSame('2026-12-15', $contentB->publish_date?->format('Y-m-d'));
    }
}

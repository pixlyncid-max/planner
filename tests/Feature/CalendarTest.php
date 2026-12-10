<?php

namespace Tests\Feature;

use App\Models\Account;
use App\Models\Content;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class CalendarTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
    }

    public function test_calendar_view_returns_only_contents_in_visible_month_range_and_unscheduled(): void
    {
        // December 2026 grid (Mon-Sun) spans 2026-11-30 through 2027-01-03.
        $account = Account::factory()->create(['user_id' => $this->user->id]);
        Content::factory()->create(['account_id' => $account->id, 'title' => 'November outside', 'publish_at' => '2026-11-29 10:00:00']);
        Content::factory()->create(['account_id' => $account->id, 'title' => 'Grid start', 'publish_at' => '2026-11-30 09:00:00']);
        Content::factory()->create(['account_id' => $account->id, 'title' => 'Mid December', 'publish_at' => '2026-12-15 12:00:00']);
        Content::factory()->create(['account_id' => $account->id, 'title' => 'Grid end', 'publish_at' => '2027-01-03 18:00:00']);
        Content::factory()->create(['account_id' => $account->id, 'title' => 'January outside', 'publish_at' => '2027-01-04 00:00:00']);
        Content::factory()->create(['account_id' => $account->id, 'title' => 'Unscheduled item', 'publish_at' => null]);

        $this->actingAs($this->user)
            ->get('/konten?tampilan=kalender&bulan=2026-12')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Planner/Index')
                ->where('activeMonth', '2026-12')
                ->has('contents', 3)
                ->where('contents.0.title', 'Grid start')
                ->where('contents.1.title', 'Mid December')
                ->where('contents.2.title', 'Grid end')
                ->has('unscheduledContents', 1)
                ->where('unscheduledContents.0.title', 'Unscheduled item'),
            );
    }

    public function test_reschedule_updates_date_and_preserves_existing_time(): void
    {
        $content = Content::factory()->create([
            'user_id' => $this->user->id,
            'publish_at' => '2026-12-10 14:30:00',
        ]);

        $response = $this->actingAs($this->user)->patch("/contents/{$content->id}/reschedule", [
            'publish_at' => '2026-12-18',
        ]);

        $response->assertRedirect();
        $response->assertSessionHasNoErrors();
        $this->assertSame('2026-12-18 14:30:00', $content->fresh()->publish_at->format('Y-m-d H:i:s'));
    }

    public function test_unscheduled_content_can_be_scheduled_via_reschedule(): void
    {
        $content = Content::factory()->create([
            'user_id' => $this->user->id,
            'publish_at' => null,
        ]);

        $this->actingAs($this->user)
            ->patch("/contents/{$content->id}/reschedule", [
                'publish_at' => '2026-12-22',
            ])
            ->assertSessionHasNoErrors();

        $this->assertSame('2026-12-22 00:00:00', $content->fresh()->publish_at->format('Y-m-d H:i:s'));
    }

    public function test_account_and_search_filters_apply_to_calendar_and_unscheduled_panel(): void
    {
        $accountA = Account::factory()->create(['user_id' => $this->user->id]);
        $accountB = Account::factory()->create(['user_id' => $this->user->id]);

        Content::factory()->create(['account_id' => $accountA->id, 'title' => 'Kopi pagi', 'publish_at' => '2026-12-10']);
        Content::factory()->create(['account_id' => $accountB->id, 'title' => 'Kopi sore', 'publish_at' => '2026-12-10']);
        Content::factory()->create(['account_id' => $accountA->id, 'title' => 'Kopi ide', 'publish_at' => null]);
        Content::factory()->create(['account_id' => $accountA->id, 'title' => 'Teh ide', 'publish_at' => null]);

        $this->actingAs($this->user)
            ->get("/konten?tampilan=kalender&bulan=2026-12&akun={$accountA->id}&q=Kopi")
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('contents', 1)
                ->where('contents.0.title', 'Kopi pagi')
                ->has('unscheduledContents', 1)
                ->where('unscheduledContents.0.title', 'Kopi ide'),
            );
    }
}

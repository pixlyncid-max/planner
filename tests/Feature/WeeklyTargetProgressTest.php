<?php

namespace Tests\Feature;

use App\Enums\ContentStatus;
use App\Models\Account;
use App\Models\Content;
use App\Models\User;
use App\Services\WeeklyTargetProgress;
use Carbon\Carbon;
use Database\Seeders\DemoDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class WeeklyTargetProgressTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    public function test_demo_seeder_weekly_targets_match_prototype_on_2026_12_10(): void
    {
        Carbon::setTestNow(Carbon::create(2026, 12, 10, 12, 0, 0, 'Asia/Jakarta'));

        $this->seed(DemoDataSeeder::class);
        $demoUser = User::query()->where('email', 'user@contentplanner.local')->firstOrFail();

        $this->actingAs($demoUser)
            ->get('/konten')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('accounts', 3)
                ->where('accounts.0.name', 'Kopi Senja')
                ->where('accounts.0.platform', 'instagram')
                ->where('accounts.0.weeklyCount', 2)
                ->where('accounts.0.weeklyTarget', 3)
                ->where('accounts.1.name', 'Kopi Senja')
                ->where('accounts.1.platform', 'tiktok')
                ->where('accounts.1.weeklyCount', 0)
                ->where('accounts.1.weeklyTarget', 3)
                ->where('accounts.2.name', 'Studio Rina')
                ->where('accounts.2.platform', 'linkedin')
                ->where('accounts.2.weeklyCount', 0)
                ->where('accounts.2.weeklyTarget', 3),
            );
    }

    public function test_counts_only_scheduled_and_published_within_monday_to_sunday_week(): void
    {
        Carbon::setTestNow(Carbon::create(2026, 12, 10, 10, 0, 0, 'Asia/Jakarta'));

        $account = Account::factory()->create(['user_id' => $this->user->id, 'weekly_target' => 5]);

        // Inside week (Mon 2026-12-07 .. Sun 2026-12-13) and valid statuses
        Content::factory()->create(['account_id' => $account->id, 'status' => ContentStatus::Scheduled, 'publish_at' => '2026-12-07 00:00:00']);
        Content::factory()->create(['account_id' => $account->id, 'status' => ContentStatus::Published, 'publish_at' => '2026-12-13 23:59:59']);

        // Inside week but non-counted statuses
        Content::factory()->create(['account_id' => $account->id, 'status' => ContentStatus::Idea, 'publish_at' => '2026-12-08 10:00:00']);
        Content::factory()->create(['account_id' => $account->id, 'status' => ContentStatus::Production, 'publish_at' => '2026-12-09 10:00:00']);
        Content::factory()->create(['account_id' => $account->id, 'status' => ContentStatus::Review, 'publish_at' => '2026-12-10 10:00:00']);

        // Outside week boundaries
        Content::factory()->create(['account_id' => $account->id, 'status' => ContentStatus::Published, 'publish_at' => '2026-12-06 23:59:59']);
        Content::factory()->create(['account_id' => $account->id, 'status' => ContentStatus::Scheduled, 'publish_at' => '2026-12-14 00:00:00']);

        // Unscheduled
        Content::factory()->create(['account_id' => $account->id, 'status' => ContentStatus::Scheduled, 'publish_at' => null]);

        $counts = app(WeeklyTargetProgress::class)->countsByAccount($this->user->id);

        $this->assertSame(2, $counts->get($account->id, 0));
    }

    public function test_weekly_target_respects_application_timezone(): void
    {
        config(['app.timezone' => 'Asia/Jakarta']);

        // Sunday 2026-12-06 18:00 UTC is Monday 2026-12-07 01:00 Asia/Jakarta.
        $utcReference = Carbon::create(2026, 12, 6, 18, 0, 0, 'UTC');
        Carbon::setTestNow($utcReference);

        $account = Account::factory()->create(['user_id' => $this->user->id, 'weekly_target' => 2]);

        // Stored in app timezone (Asia/Jakarta): Monday 2026-12-07 09:00:00
        Content::factory()->create([
            'account_id' => $account->id,
            'status' => ContentStatus::Scheduled,
            'publish_at' => '2026-12-07 09:00:00',
        ]);

        // Previous week in Asia/Jakarta
        Content::factory()->create([
            'account_id' => $account->id,
            'status' => ContentStatus::Published,
            'publish_at' => '2026-12-06 23:00:00',
        ]);

        $counts = app(WeeklyTargetProgress::class)->countsByAccount($this->user->id);

        $this->assertSame(1, $counts->get($account->id, 0));
    }
}

<?php

namespace Tests\Feature;

use App\Enums\ContentFormat;
use App\Enums\ContentStatus;
use App\Enums\Platform;
use App\Models\Account;
use App\Models\ChecklistItem;
use App\Models\Content;
use App\Models\Pillar;
use Carbon\CarbonInterface;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ContentModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_enums_provide_indonesian_labels_order_and_colors(): void
    {
        $this->assertSame('Ide', ContentStatus::Idea->label());
        $this->assertSame('Produksi', ContentStatus::Production->label());
        $this->assertSame('Review', ContentStatus::Review->label());
        $this->assertSame('Terjadwal', ContentStatus::Scheduled->label());
        $this->assertSame('Terbit', ContentStatus::Published->label());

        $this->assertSame(1, ContentStatus::Idea->order());
        $this->assertSame(5, ContentStatus::Published->order());
        $this->assertSame('#f5c542', ContentStatus::Idea->color());
        $this->assertSame('#ff7a59', ContentStatus::Published->color());

        $this->assertSame('Carousel', ContentFormat::Carousel->label());
        $this->assertSame('Instagram', Platform::Instagram->label());
        $this->assertSame('TikTok', Platform::Tiktok->label());
        $this->assertSame('LinkedIn', Platform::Linkedin->label());
    }

    public function test_models_cast_enums_dates_and_define_relationships(): void
    {
        $account = Account::factory()->create(['platform' => Platform::Instagram]);
        $pillar = Pillar::factory()->create(['name' => 'Promosi']);
        $content = Content::factory()->create([
            'account_id' => $account->id,
            'pillar_id' => $pillar->id,
            'format' => ContentFormat::Reels,
            'status' => ContentStatus::Scheduled,
            'publish_at' => '2026-12-11 00:00:00',
        ]);
        ChecklistItem::factory()->create(['content_id' => $content->id, 'is_done' => true]);

        $fresh = $content->fresh(['account', 'pillar', 'checklistItems']);

        $this->assertInstanceOf(ContentFormat::class, $fresh->format);
        $this->assertInstanceOf(ContentStatus::class, $fresh->status);
        $this->assertInstanceOf(CarbonInterface::class, $fresh->publish_at);
        $this->assertSame(Platform::Instagram, $fresh->account->platform);
        $this->assertSame('Promosi', $fresh->pillar->name);
        $this->assertCount(1, $fresh->checklistItems);
        $this->assertTrue($fresh->checklistItems->first()->is_done);
    }

    public function test_for_account_scope_filters_when_id_provided(): void
    {
        $accountA = Account::factory()->create();
        $accountB = Account::factory()->create();
        Content::factory()->create(['account_id' => $accountA->id]);
        Content::factory()->create(['account_id' => $accountB->id]);

        $this->assertCount(1, Content::query()->forAccount($accountA->id)->get());
        $this->assertCount(2, Content::query()->forAccount(null)->get());
    }

    public function test_search_scope_matches_title_caption_and_production_notes(): void
    {
        Content::factory()->create(['title' => 'Tips seduh V60', 'caption' => null, 'production_notes' => null]);
        Content::factory()->create(['title' => 'Promo akhir pekan', 'caption' => 'Kopi arabika segar', 'production_notes' => null]);
        Content::factory()->create(['title' => 'Video singkat', 'caption' => null, 'production_notes' => 'Rekam mesin espresso']);

        $this->assertCount(1, Content::query()->search('V60')->get());
        $this->assertCount(1, Content::query()->search('arabika')->get());
        $this->assertCount(1, Content::query()->search('espresso')->get());
        $this->assertCount(3, Content::query()->search('   ')->get());
    }

    public function test_in_week_and_in_month_scopes_respect_calendar_boundaries(): void
    {
        // Week of 2026-12-10 (Thu) is Mon 2026-12-07 through Sun 2026-12-13.
        Content::factory()->create(['title' => 'Before week', 'publish_at' => '2026-12-06 23:59:59']);
        Content::factory()->create(['title' => 'Start of week', 'publish_at' => '2026-12-07 00:00:00']);
        Content::factory()->create(['title' => 'End of week', 'publish_at' => '2026-12-13 23:59:59']);
        Content::factory()->create(['title' => 'Next week', 'publish_at' => '2026-12-14 00:00:00']);
        Content::factory()->create(['title' => 'Next month', 'publish_at' => '2027-01-01 00:00:00']);

        $weekTitles = Content::query()->inWeek('2026-12-10')->pluck('title')->all();
        $this->assertEqualsCanonicalizing(['Start of week', 'End of week'], $weekTitles);

        $monthTitles = Content::query()->inMonth('2026-12-10')->pluck('title')->all();
        $this->assertEqualsCanonicalizing(['Before week', 'Start of week', 'End of week', 'Next week'], $monthTitles);
    }

    public function test_ordered_for_table_places_ascending_dates_first_and_null_last(): void
    {
        Content::factory()->create(['title' => 'Unscheduled', 'publish_at' => null]);
        Content::factory()->create(['title' => 'Later', 'publish_at' => '2026-12-15 00:00:00']);
        Content::factory()->create(['title' => 'Earlier', 'publish_at' => '2026-12-08 00:00:00']);

        $titles = Content::query()->orderedForTable()->pluck('title')->all();

        $this->assertSame(['Earlier', 'Later', 'Unscheduled'], $titles);
    }
}

<?php

namespace Tests\Feature;

use App\Enums\ContentFormat;
use App\Enums\ContentStatus;
use App\Models\Account;
use App\Models\Content;
use App\Models\Pillar;
use App\Models\User;
use Database\Seeders\DemoDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class ContentTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
    }

    public function test_authenticated_user_can_create_content(): void
    {
        $account = Account::factory()->create(['user_id' => $this->user->id]);
        $pillar = Pillar::factory()->create(['user_id' => $this->user->id]);

        $response = $this->actingAs($this->user)->post('/contents', [
            'title' => 'Konten promo baru',
            'account_id' => $account->id,
            'pillar_id' => $pillar->id,
            'format' => ContentFormat::Carousel->value,
            'status' => ContentStatus::Idea->value,
            'publish_at' => '2026-12-20',
            'caption' => 'Caption promo',
            'production_notes' => 'Catatan produksi',
            'asset_url' => 'https://drive.google.com/file/d/123',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success', 'Konten disimpan');

        $this->assertDatabaseHas('contents', [
            'title' => 'Konten promo baru',
            'account_id' => $account->id,
            'pillar_id' => $pillar->id,
            'format' => 'carousel',
            'status' => 'idea',
            'board_position' => 1,
        ]);
    }

    public function test_create_content_validates_required_fields_and_asset_url(): void
    {
        $response = $this->actingAs($this->user)->post('/contents', [
            'title' => '',
            'account_id' => '',
            'format' => 'invalid',
            'status' => 'invalid',
            'asset_url' => 'not-a-url',
        ]);

        $response->assertSessionHasErrors(['title', 'account_id', 'format', 'status', 'asset_url']);
    }

    public function test_authenticated_user_can_update_content(): void
    {
        $account = Account::factory()->create(['user_id' => $this->user->id]);
        $content = Content::factory()->create([
            'user_id' => $this->user->id,
            'account_id' => $account->id,
            'title' => 'Judul lama',
            'status' => ContentStatus::Idea,
        ]);

        $response = $this->actingAs($this->user)->put("/contents/{$content->id}", [
            'title' => 'Judul baru',
            'account_id' => $account->id,
            'pillar_id' => null,
            'format' => ContentFormat::Reels->value,
            'status' => ContentStatus::Production->value,
            'publish_at' => '2026-12-22',
            'caption' => 'Updated caption',
            'production_notes' => null,
            'asset_url' => null,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success', 'Konten disimpan');

        $this->assertDatabaseHas('contents', [
            'id' => $content->id,
            'title' => 'Judul baru',
            'format' => 'reels',
            'status' => 'production',
        ]);
    }

    public function test_authenticated_user_can_destroy_content(): void
    {
        $content = Content::factory()->create(['user_id' => $this->user->id]);

        $response = $this->actingAs($this->user)->delete("/contents/{$content->id}");

        $response->assertRedirect();
        $response->assertSessionHas('success', 'Konten dihapus');
        $this->assertDatabaseMissing('contents', ['id' => $content->id]);
    }

    public function test_authenticated_user_can_duplicate_content(): void
    {
        $content = Content::factory()->create([
            'user_id' => $this->user->id,
            'title' => 'Menu baru bulan ini',
            'format' => ContentFormat::Carousel,
            'status' => ContentStatus::Idea,
        ]);

        $response = $this->actingAs($this->user)->post("/contents/{$content->id}/duplicate");

        $response->assertRedirect();
        $response->assertSessionHas('success', 'Konten diduplikat');
        $this->assertDatabaseHas('contents', [
            'title' => 'Menu baru bulan ini (Salinan)',
            'account_id' => $content->account_id,
            'format' => 'carousel',
        ]);
    }

    public function test_demo_seeder_produces_expected_table_order_and_sidebar_status_counts(): void
    {
        $this->seed(DemoDataSeeder::class);
        $demoUser = User::query()->where('email', 'user@contentplanner.local')->firstOrFail();

        $this->actingAs($demoUser)
            ->get('/konten?tampilan=tabel')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Planner/Index')
                ->has('contents', 7)
                ->where('contents.0.title', 'Menu baru bulan ini')
                ->where('contents.6.title', 'Tren kopi 2027')
                ->where('contents.6.publishAt', null)
                ->where('statusSummaries.0.count', 2)
                ->where('statusSummaries.1.count', 2)
                ->where('statusSummaries.2.count', 1)
                ->where('statusSummaries.3.count', 1)
                ->where('statusSummaries.4.count', 1),
            );
    }

    public function test_search_status_filter_and_sorting_work_together(): void
    {
        $account = Account::factory()->create(['user_id' => $this->user->id]);
        Content::factory()->create([
            'account_id' => $account->id,
            'title' => 'Alpha kopi',
            'status' => ContentStatus::Idea,
            'publish_at' => '2026-12-10',
        ]);
        Content::factory()->create([
            'account_id' => $account->id,
            'title' => 'Zulu kopi',
            'status' => ContentStatus::Idea,
            'publish_at' => '2026-12-12',
        ]);
        Content::factory()->create([
            'account_id' => $account->id,
            'title' => 'Beta kopi',
            'status' => ContentStatus::Published,
            'publish_at' => '2026-12-11',
        ]);

        $this->actingAs($this->user)
            ->get("/konten?akun={$account->id}&status=idea&q=kopi&sort=title&dir=desc")
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('contents', 2)
                ->where('contents.0.title', 'Zulu kopi')
                ->where('contents.1.title', 'Alpha kopi')
                ->where('activeStatus', 'idea'),
            );
    }

    public function test_authenticated_user_can_create_pillar(): void
    {
        $response = $this->actingAs($this->user)->post('/pillars', [
            'name' => 'Testimoni',
            'color' => '#2fb5a8',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success', 'Pilar ditambahkan');
        $this->assertDatabaseHas('pillars', ['name' => 'Testimoni', 'color' => '#2fb5a8']);
    }
}

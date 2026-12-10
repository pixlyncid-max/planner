<?php

namespace Tests\Feature;

use App\Enums\ContentStatus;
use App\Enums\ContentType;
use App\Enums\Role;
use App\Models\Account;
use App\Models\Content;
use App\Models\Pillar;
use App\Models\Plan;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class ContentPlannerFeatureTest extends TestCase
{
    use RefreshDatabase;

    public function test_content_crud_with_full_fields_and_restore_undo(): void
    {
        $pro = Plan::query()->where('code', 'pro')->first() ?? Plan::factory()->create();
        $workspace = Workspace::factory()->create(['plan_id' => $pro->id]);
        $owner = User::factory()->create(['workspace_id' => $workspace->id, 'role' => Role::Owner]);
        $account = Account::factory()->create(['workspace_id' => $workspace->id]);
        $pillar = Pillar::factory()->create(['workspace_id' => $workspace->id]);

        $this->actingAs($owner)
            ->post('/contents', [
                'title' => 'Tips Seduh Pagi',
                'account_id' => $account->id,
                'pillar_id' => $pillar->id,
                'content_type' => ContentType::Reels->value,
                'format' => ContentType::Reels->value,
                'status' => ContentStatus::Idea->value,
                'publish_date' => '2026-12-20',
                'reference_url' => 'https://example.com/ref',
                'brief_url' => 'https://docs.google.com/document/d/1',
                'design_url' => 'https://canva.com/design/abc',
                'hook_text' => '3 detik pertama bikin penasaran',
                'body_copy' => 'Langkah seduh kopi di rumah',
                'caption' => 'Coba resep ini besok pagi!',
            ])
            ->assertRedirect()
            ->assertSessionHas('success', 'Konten disimpan');

        $content = Content::withoutGlobalScope('workspace')
            ->where('workspace_id', $workspace->id)
            ->where('title', 'Tips Seduh Pagi')
            ->firstOrFail();

        $this->assertSame($owner->id, $content->created_by);
        $this->assertSame(ContentType::Reels, $content->content_type);
        $this->assertSame('3 detik pertama bikin penasaran', $content->hook_text);

        // Update sets updated_by
        $this->actingAs($owner)
            ->put("/contents/{$content->id}", [
                'title' => 'Tips Seduh Pagi (Revisi)',
                'account_id' => $account->id,
                'pillar_id' => $pillar->id,
                'content_type' => ContentType::Carousel->value,
                'format' => ContentType::Carousel->value,
                'status' => ContentStatus::Scheduled->value,
                'publish_date' => '2026-12-21',
                'caption' => 'Caption sudah siap tayang',
            ])
            ->assertRedirect();

        $content->refresh();
        $this->assertSame($owner->id, $content->updated_by);
        $this->assertSame(ContentStatus::Scheduled, $content->status);

        // Soft delete + Urungkan restore
        $this->actingAs($owner)
            ->delete("/contents/{$content->id}")
            ->assertRedirect()
            ->assertSessionHas('deleted_content_id', $content->id);

        $this->assertSoftDeleted('contents', ['id' => $content->id]);

        $this->actingAs($owner)
            ->post("/contents/{$content->id}/restore")
            ->assertRedirect()
            ->assertSessionHas('success', 'Konten dipulihkan');

        $this->assertNotSoftDeleted('contents', ['id' => $content->id]);
    }

    public function test_url_validation_rejects_non_http_links(): void
    {
        $owner = User::factory()->create();
        $account = Account::factory()->create(['workspace_id' => $owner->workspace_id]);

        $this->actingAs($owner)
            ->post('/contents', [
                'title' => 'Konten Link Salah',
                'account_id' => $account->id,
                'content_type' => ContentType::Feed->value,
                'format' => ContentType::Feed->value,
                'status' => ContentStatus::Idea->value,
                'reference_url' => 'not-a-url',
                'brief_url' => 'ftp://invalid.test',
                'design_url' => 'canva.com/abc',
            ])
            ->assertSessionHasErrors(['reference_url', 'brief_url', 'design_url']);
    }

    public function test_starter_plan_enforces_max_contents_limit(): void
    {
        $starter = Plan::query()->where('code', 'starter')->first()
            ?? Plan::factory()->starter()->create();
        $starter->update(['max_contents' => 2]);

        $workspace = Workspace::factory()->create(['plan_id' => $starter->id]);
        $owner = User::factory()->create(['workspace_id' => $workspace->id, 'role' => Role::Owner]);
        $account = Account::factory()->create(['workspace_id' => $workspace->id]);

        Content::factory()->count(2)->create([
            'workspace_id' => $workspace->id,
            'account_id' => $account->id,
        ]);

        $this->actingAs($owner)
            ->post('/contents', [
                'title' => 'Konten Ketiga',
                'account_id' => $account->id,
                'content_type' => ContentType::Feed->value,
                'format' => ContentType::Feed->value,
                'status' => ContentStatus::Idea->value,
            ])
            ->assertSessionHasErrors([
                'limit' => 'Paket Starter sampai 2 konten aktif. Hubungi admin untuk upgrade ke Pro.',
            ]);
    }

    public function test_search_matches_copywriting_and_type_filter_works(): void
    {
        $owner = User::factory()->create();
        $account = Account::factory()->create(['workspace_id' => $owner->workspace_id]);

        Content::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'account_id' => $account->id,
            'title' => 'Konten A',
            'format' => ContentType::Reels->value,
            'content_type' => ContentType::Reels,
            'hook_text' => 'Rahasia espresso manis',
        ]);

        Content::factory()->create([
            'workspace_id' => $owner->workspace_id,
            'account_id' => $account->id,
            'title' => 'Konten B',
            'format' => ContentType::Feed->value,
            'content_type' => ContentType::Feed,
            'hook_text' => 'Tips foto produk',
        ]);

        $this->actingAs($owner)
            ->get('/konten?q=espresso&tipe=reels')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('contents', 1)
                ->where('contents.0.title', 'Konten A'),
            );
    }

    public function test_cross_workspace_restore_is_blocked(): void
    {
        $ownerA = User::factory()->create();
        $ownerB = User::factory()->create();
        $accountB = Account::factory()->create(['workspace_id' => $ownerB->workspace_id]);
        $contentB = Content::factory()->create([
            'workspace_id' => $ownerB->workspace_id,
            'account_id' => $accountB->id,
        ]);
        $contentB->delete();

        $this->actingAs($ownerA)
            ->post("/contents/{$contentB->id}/restore")
            ->assertNotFound();
    }
}

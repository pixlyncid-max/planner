<?php

namespace Tests\Feature;

use App\Enums\ContentFormat;
use App\Enums\ContentStatus;
use App\Enums\ContentType;
use App\Models\Account;
use App\Models\ChecklistItem;
use App\Models\ChecklistTemplate;
use App\Models\ChecklistTemplateItem;
use App\Models\Content;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class ChecklistTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
    }

    public function test_creating_content_copies_checklist_templates_for_its_format(): void
    {
        $account = Account::factory()->create([
            'workspace_id' => $this->user->workspace_id,
            'user_id' => $this->user->id,
        ]);
        $reelsTemplate = ChecklistTemplate::create([
            'workspace_id' => $this->user->workspace_id,
            'name' => 'Reels',
            'content_type' => ContentType::Reels,
            'sort_order' => 1,
        ]);
        ChecklistTemplateItem::create(['workspace_id' => $this->user->workspace_id, 'template_id' => $reelsTemplate->id, 'title' => 'Tentukan hook', 'start_offset_days' => -3, 'end_offset_days' => -2, 'sort_order' => 1]);
        ChecklistTemplateItem::create(['workspace_id' => $this->user->workspace_id, 'template_id' => $reelsTemplate->id, 'title' => 'Rekam video', 'start_offset_days' => -2, 'end_offset_days' => -1, 'sort_order' => 2]);

        $carouselTemplate = ChecklistTemplate::create([
            'workspace_id' => $this->user->workspace_id,
            'name' => 'Carousel',
            'content_type' => ContentType::Carousel,
            'sort_order' => 2,
        ]);
        ChecklistTemplateItem::create(['workspace_id' => $this->user->workspace_id, 'template_id' => $carouselTemplate->id, 'title' => 'Desain slide', 'start_offset_days' => -3, 'end_offset_days' => -1, 'sort_order' => 1]);

        $this->actingAs($this->user)->post('/contents', [
            'title' => 'Reels kopi pagi',
            'account_id' => $account->id,
            'format' => ContentFormat::Reels->value,
            'status' => ContentStatus::Idea->value,
        ])->assertRedirect();

        $content = Content::query()->where('title', 'Reels kopi pagi')->firstOrFail();

        $this->assertCount(2, $content->checklistItems);
        $this->assertSame(['Tentukan hook', 'Rekam video'], $content->checklistItems->pluck('label')->all());
        $this->assertFalse($content->checklistItems->first()->is_done);
    }

    public function test_changing_format_does_not_modify_existing_checklist(): void
    {
        $account = Account::factory()->create([
            'workspace_id' => $this->user->workspace_id,
            'user_id' => $this->user->id,
        ]);
        $content = Content::factory()->create([
            'workspace_id' => $this->user->workspace_id,
            'user_id' => $this->user->id,
            'account_id' => $account->id,
            'format' => ContentFormat::Reels,
            'status' => ContentStatus::Idea,
        ]);
        ChecklistItem::factory()->create(['content_id' => $content->id, 'label' => 'Item lama']);
        $carouselTemplate = ChecklistTemplate::create([
            'workspace_id' => $this->user->workspace_id,
            'name' => 'Carousel',
            'content_type' => ContentType::Carousel,
            'sort_order' => 1,
        ]);
        ChecklistTemplateItem::create(['workspace_id' => $this->user->workspace_id, 'template_id' => $carouselTemplate->id, 'title' => 'Template baru', 'start_offset_days' => -2, 'end_offset_days' => -1, 'sort_order' => 1]);

        $this->actingAs($this->user)->put("/contents/{$content->id}", [
            'title' => $content->title,
            'account_id' => $account->id,
            'format' => ContentFormat::Carousel->value,
            'status' => ContentStatus::Idea->value,
        ])->assertRedirect();

        $items = $content->fresh('checklistItems')->checklistItems;
        $this->assertCount(1, $items);
        $this->assertSame('Item lama', $items->first()->label);
    }

    public function test_checklist_item_crud_and_review_transition_flow(): void
    {
        $content = Content::factory()->create([
            'user_id' => $this->user->id,
            'status' => ContentStatus::Production,
            'board_position' => 1,
        ]);

        // Add two items
        $this->actingAs($this->user)->post("/contents/{$content->id}/checklist", ['label' => 'Langkah 1'])->assertRedirect();
        $this->actingAs($this->user)->post("/contents/{$content->id}/checklist", ['label' => 'Langkah 2'])->assertRedirect();

        $items = $content->checklistItems()->get();
        $this->assertCount(2, $items);

        // Moving to Review fails when both are unchecked
        $this->actingAs($this->user)
            ->patch("/contents/{$content->id}/move", [
                'status' => ContentStatus::Review->value,
                'board_position' => 1,
            ])
            ->assertSessionHasErrors([
                'status' => 'Belum bisa masuk Review: 2 item checklist belum selesai.',
            ]);

        // Check both items and rename first
        $this->actingAs($this->user)->patch("/contents/{$content->id}/checklist/{$items[0]->id}", [
            'is_done' => true,
            'label' => 'Langkah 1 (revisi)',
        ])->assertRedirect();

        $this->actingAs($this->user)->patch("/contents/{$content->id}/checklist/{$items[1]->id}", [
            'is_done' => true,
        ])->assertRedirect();

        // Reorder
        $this->actingAs($this->user)->patch("/contents/{$content->id}/checklist/reorder", [
            'ids' => [$items[1]->id, $items[0]->id],
        ])->assertRedirect();

        $this->assertSame(['Langkah 2', 'Langkah 1 (revisi)'], $content->checklistItems()->pluck('label')->all());

        // Now moving to Review succeeds
        $this->actingAs($this->user)
            ->patch("/contents/{$content->id}/move", [
                'status' => ContentStatus::Review->value,
                'board_position' => 1,
            ])
            ->assertSessionHasNoErrors();

        $this->assertSame(ContentStatus::Review, $content->fresh()->status);

        // Delete one item
        $this->actingAs($this->user)->delete("/contents/{$content->id}/checklist/{$items[0]->id}")->assertRedirect();
        $this->assertCount(1, $content->checklistItems()->get());
    }

    public function test_checklist_templates_can_be_managed_on_settings(): void
    {
        $this->actingAs($this->user)
            ->post('/checklist-templates', ['content_type' => ContentType::Feed->value, 'name' => 'Template Feed'])
            ->assertRedirect();

        $template = ChecklistTemplate::query()->where('name', 'Template Feed')->firstOrFail();

        $this->actingAs($this->user)
            ->patch("/checklist-templates/{$template->id}", ['name' => 'Template Feed Produk'])
            ->assertRedirect();

        $this->assertDatabaseHas('checklist_templates', ['id' => $template->id, 'name' => 'Template Feed Produk']);

        $this->actingAs($this->user)
            ->get('/pengaturan')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Settings/Index')
                ->has('templates', 1),
            );

        $this->actingAs($this->user)
            ->delete("/checklist-templates/{$template->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('checklist_templates', ['id' => $template->id]);
    }
}

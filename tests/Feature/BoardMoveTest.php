<?php

namespace Tests\Feature;

use App\Enums\ContentStatus;
use App\Models\Account;
use App\Models\ChecklistItem;
use App\Models\Content;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BoardMoveTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
    }

    public function test_can_reorder_cards_within_same_column(): void
    {
        $account = Account::factory()->create(['user_id' => $this->user->id]);
        $first = Content::factory()->create([
            'account_id' => $account->id,
            'status' => ContentStatus::Idea,
            'board_position' => 1,
        ]);
        $second = Content::factory()->create([
            'account_id' => $account->id,
            'status' => ContentStatus::Idea,
            'board_position' => 2,
        ]);
        $third = Content::factory()->create([
            'account_id' => $account->id,
            'status' => ContentStatus::Idea,
            'board_position' => 3,
        ]);

        $response = $this->actingAs($this->user)->patch("/contents/{$third->id}/move", [
            'status' => ContentStatus::Idea->value,
            'board_position' => 1,
        ]);

        $response->assertRedirect();
        $response->assertSessionHasNoErrors();

        $this->assertSame(1, $third->fresh()->board_position);
        $this->assertSame(2, $first->fresh()->board_position);
        $this->assertSame(3, $second->fresh()->board_position);
    }

    public function test_moving_across_columns_shifts_positions_in_source_and_target(): void
    {
        $account = Account::factory()->create(['user_id' => $this->user->id]);
        $idea1 = Content::factory()->create([
            'account_id' => $account->id,
            'status' => ContentStatus::Idea,
            'board_position' => 1,
        ]);
        $idea2 = Content::factory()->create([
            'account_id' => $account->id,
            'status' => ContentStatus::Idea,
            'board_position' => 2,
        ]);
        $prod1 = Content::factory()->create([
            'account_id' => $account->id,
            'status' => ContentStatus::Production,
            'board_position' => 1,
        ]);

        $response = $this->actingAs($this->user)->patch("/contents/{$idea1->id}/move", [
            'status' => ContentStatus::Production->value,
            'board_position' => 1,
        ]);

        $response->assertRedirect();
        $response->assertSessionHasNoErrors();

        $this->assertSame(ContentStatus::Production, $idea1->fresh()->status);
        $this->assertSame(1, $idea1->fresh()->board_position);
        $this->assertSame(2, $prod1->fresh()->board_position);
        $this->assertSame(1, $idea2->fresh()->board_position);
    }

    public function test_moving_to_review_rejects_when_checklist_incomplete(): void
    {
        $content = Content::factory()->create([
            'user_id' => $this->user->id,
            'status' => ContentStatus::Production,
            'board_position' => 1,
        ]);
        ChecklistItem::factory()->create([
            'content_id' => $content->id,
            'is_done' => true,
            'sort_order' => 1,
        ]);
        ChecklistItem::factory()->count(2)->create([
            'content_id' => $content->id,
            'is_done' => false,
            'sort_order' => 2,
        ]);

        $response = $this->actingAs($this->user)->patch("/contents/{$content->id}/move", [
            'status' => ContentStatus::Review->value,
            'board_position' => 1,
        ]);

        $response->assertSessionHasErrors([
            'status' => 'Belum bisa masuk Review: 2 item checklist belum selesai.',
        ]);
        $this->assertSame(ContentStatus::Production, $content->fresh()->status);
    }

    public function test_moving_to_review_succeeds_when_checklist_complete_or_empty(): void
    {
        $withComplete = Content::factory()->create([
            'user_id' => $this->user->id,
            'status' => ContentStatus::Production,
            'board_position' => 1,
        ]);
        ChecklistItem::factory()->create([
            'content_id' => $withComplete->id,
            'is_done' => true,
        ]);

        $withoutChecklist = Content::factory()->create([
            'user_id' => $this->user->id,
            'status' => ContentStatus::Production,
            'board_position' => 2,
        ]);

        $this->actingAs($this->user)
            ->patch("/contents/{$withComplete->id}/move", [
                'status' => ContentStatus::Review->value,
                'board_position' => 1,
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($this->user)
            ->patch("/contents/{$withoutChecklist->id}/move", [
                'status' => ContentStatus::Review->value,
                'board_position' => 2,
            ])
            ->assertSessionHasNoErrors();

        $this->assertSame(ContentStatus::Review, $withComplete->fresh()->status);
        $this->assertSame(ContentStatus::Review, $withoutChecklist->fresh()->status);
    }

    public function test_moving_to_scheduled_requires_publish_date_and_caption(): void
    {
        $content = Content::factory()->create([
            'user_id' => $this->user->id,
            'status' => ContentStatus::Review,
            'publish_at' => null,
            'caption' => null,
            'board_position' => 1,
        ]);

        $this->actingAs($this->user)
            ->patch("/contents/{$content->id}/move", [
                'status' => ContentStatus::Scheduled->value,
                'board_position' => 1,
            ])
            ->assertSessionHasErrors([
                'status' => 'Belum bisa dijadwalkan: isi tanggal tayang dan caption dulu.',
            ]);

        $this->assertSame(ContentStatus::Review, $content->fresh()->status);

        $content->update([
            'publish_at' => '2026-12-20 00:00:00',
            'caption' => 'Siap tayang',
        ]);

        $this->actingAs($this->user)
            ->patch("/contents/{$content->id}/move", [
                'status' => ContentStatus::Scheduled->value,
                'board_position' => 1,
            ])
            ->assertSessionHasNoErrors();

        $this->assertSame(ContentStatus::Scheduled, $content->fresh()->status);
    }

    public function test_moving_to_published_requires_publish_date(): void
    {
        $content = Content::factory()->create([
            'user_id' => $this->user->id,
            'status' => ContentStatus::Scheduled,
            'publish_at' => null,
            'board_position' => 1,
        ]);

        $this->actingAs($this->user)
            ->patch("/contents/{$content->id}/move", [
                'status' => ContentStatus::Published->value,
                'board_position' => 1,
            ])
            ->assertSessionHasErrors([
                'status' => 'Belum bisa diterbitkan: isi tanggal tayang dulu.',
            ]);

        $content->update(['publish_at' => '2026-12-01 00:00:00']);

        $this->actingAs($this->user)
            ->patch("/contents/{$content->id}/move", [
                'status' => ContentStatus::Published->value,
                'board_position' => 1,
            ])
            ->assertSessionHasNoErrors();

        $this->assertSame(ContentStatus::Published, $content->fresh()->status);
    }

    public function test_backward_move_is_always_allowed(): void
    {
        $content = Content::factory()->create([
            'user_id' => $this->user->id,
            'status' => ContentStatus::Published,
            'publish_at' => null,
            'caption' => null,
            'board_position' => 1,
        ]);

        $this->actingAs($this->user)
            ->patch("/contents/{$content->id}/move", [
                'status' => ContentStatus::Production->value,
                'board_position' => 1,
            ])
            ->assertSessionHasNoErrors();

        $this->assertSame(ContentStatus::Production, $content->fresh()->status);
    }
}

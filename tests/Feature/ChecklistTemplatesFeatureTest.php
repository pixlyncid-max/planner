<?php

namespace Tests\Feature;

use App\Enums\ContentType;
use App\Enums\Role;
use App\Models\ChecklistTemplate;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ChecklistTemplatesFeatureTest extends TestCase
{
    use RefreshDatabase;

    public function test_checklist_templates_crud_duplicate_archive_and_offset_validation(): void
    {
        $owner = User::factory()->create(['role' => Role::Owner]);

        $this->actingAs($owner)->get('/akun')->assertOk();
        $this->actingAs($owner)->get('/pilar-konten')->assertOk();
        $this->actingAs($owner)->get('/template')->assertOk();

        // Invalid offset: end before start
        $this->actingAs($owner)
            ->post('/template-checklist', [
                'name' => 'Template Salah',
                'content_type' => ContentType::Reels->value,
                'items' => [
                    ['title' => 'Langkah 1', 'start_offset_days' => -2, 'end_offset_days' => -5],
                ],
            ])
            ->assertSessionHasErrors('items.0.end_offset_days');

        // Valid create
        $this->actingAs($owner)
            ->post('/template-checklist', [
                'name' => 'Reels Khusus',
                'description' => 'Alur singkat',
                'content_type' => ContentType::Reels->value,
                'items' => [
                    ['title' => 'Tulis hook', 'start_offset_days' => -5, 'end_offset_days' => -4],
                    ['title' => 'Edit & tayang', 'start_offset_days' => -2, 'end_offset_days' => 0],
                ],
            ])
            ->assertRedirect();

        $template = ChecklistTemplate::withoutGlobalScope('workspace')
            ->where('workspace_id', $owner->workspace_id)
            ->where('name', 'Reels Khusus')
            ->firstOrFail();

        $this->assertCount(2, $template->items);

        // Duplicate
        $this->actingAs($owner)
            ->post("/template-checklist/{$template->id}/duplicate")
            ->assertRedirect();

        $this->assertDatabaseHas('checklist_templates', [
            'workspace_id' => $owner->workspace_id,
            'name' => 'Reels Khusus (Salinan)',
        ]);

        // Update
        $this->actingAs($owner)
            ->put("/template-checklist/{$template->id}", [
                'name' => 'Reels Diperbarui',
                'items' => [
                    ['title' => 'Langkah baru', 'start_offset_days' => -3, 'end_offset_days' => -1],
                ],
            ])
            ->assertRedirect();

        $this->assertSame('Reels Diperbarui', $template->fresh()->name);
        $this->assertCount(1, $template->fresh('items')->items);

        // Archive
        $this->actingAs($owner)
            ->post("/template-checklist/{$template->id}/archive")
            ->assertRedirect();

        $this->assertNotNull($template->fresh()->archived_at);
    }

    public function test_checklist_templates_are_isolated_across_workspaces(): void
    {
        $wsA = Workspace::factory()->create();
        $wsB = Workspace::factory()->create();
        $ownerA = User::factory()->create(['workspace_id' => $wsA->id, 'role' => Role::Owner]);
        $templateB = ChecklistTemplate::factory()->create(['workspace_id' => $wsB->id, 'name' => 'Milik B']);

        $this->actingAs($ownerA)
            ->put("/template-checklist/{$templateB->id}", [
                'name' => 'Hack',
                'items' => [['title' => 'X', 'start_offset_days' => -1, 'end_offset_days' => 0]],
            ])
            ->assertNotFound();

        $this->actingAs($ownerA)
            ->post("/template-checklist/{$templateB->id}/archive")
            ->assertNotFound();
    }

    public function test_owner_can_update_profile_username_and_email(): void
    {
        $owner = User::factory()->create([
            'name' => 'Nama Lama',
            'username' => 'nama.lama',
            'email' => 'lama@example.com',
        ]);

        $this->actingAs($owner)
            ->put('/pengaturan/profil', [
                'name' => 'Nama Baru',
                'username' => 'NAMA.BARU',
                'email' => 'baru@example.com',
            ])
            ->assertRedirect();

        $owner->refresh();
        $this->assertSame('Nama Baru', $owner->name);
        $this->assertSame('nama.baru', $owner->username);
        $this->assertSame('baru@example.com', $owner->email);
    }
}

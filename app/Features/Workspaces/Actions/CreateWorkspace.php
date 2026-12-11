<?php

namespace App\Features\Workspaces\Actions;

use App\Enums\BillingCycle;
use App\Enums\ContentType;
use App\Enums\WorkspaceStatus;
use App\Models\ChecklistTemplate;
use App\Models\ChecklistTemplateItem;
use App\Models\Plan;
use App\Models\Workspace;

class CreateWorkspace
{
    /**
     * @param  array{name: string, plan_id: int, billing_cycle: BillingCycle|string, extra_member_packs?: int, status?: WorkspaceStatus|string, expires_on?: string|null, notes?: string|null, created_by?: int|null}  $attributes
     */
    public function handle(array $attributes): Workspace
    {
        $workspace = Workspace::create([
            'name' => $attributes['name'],
            'plan_id' => $attributes['plan_id'],
            'billing_cycle' => $attributes['billing_cycle'],
            'extra_member_packs' => (int) ($attributes['extra_member_packs'] ?? 0),
            'status' => $attributes['status'] ?? WorkspaceStatus::Active,
            'expires_on' => $attributes['expires_on'] ?? null,
            'notes' => $attributes['notes'] ?? null,
            'created_by' => $attributes['created_by'] ?? null,
        ]);

        $this->seedDefaultTemplates($workspace);

        return $workspace;
    }

    /**
     * Seed the 6 default checklist templates (4-7 steps with relative days) if the workspace has none.
     */
    public function seedDefaultTemplates(Workspace $workspace): void
    {
        $hasTemplates = ChecklistTemplate::withoutGlobalScope('workspace')
            ->where('workspace_id', $workspace->id)
            ->exists();

        if ($hasTemplates) {
            return;
        }

        $definitions = [
            [
                'name' => 'Reels',
                'description' => 'Alur produksi video vertikal pendek dari riset hook sampai tayang.',
                'content_type' => ContentType::Reels,
                'items' => [
                    ['Riset tren audio & tentukan hook 3 detik', -6, -5],
                    ['Tulis skrip singkat & shot list', -5, -4],
                    ['Rekam video vertikal', -4, -3],
                    ['Edit potongan, teks cover, & subtitle', -2, -1],
                    ['Siapkan caption, hashtag, & jadwal tayang', -1, 0],
                    ['Publikasikan & balas komentar awal', 0, 0],
                ],
            ],
            [
                'name' => 'Carousel',
                'description' => 'Produksi konten slide edukasi atau promosi.',
                'content_type' => ContentType::Carousel,
                'items' => [
                    ['Tentukan topik & alur pesan tiap slide', -6, -5],
                    ['Tulis copywriting cover & isi slide', -5, -4],
                    ['Desain visual & cek keterbacaan di HP', -3, -2],
                    ['Review ejaan, CTA, & tautan', -1, -1],
                    ['Jadwalkan atau terbitkan carousel', 0, 0],
                ],
            ],
            [
                'name' => 'Feed',
                'description' => 'Konten gambar tunggal atau infografis untuk feed.',
                'content_type' => ContentType::Feed,
                'items' => [
                    ['Siapkan konsep & referensi visual', -5, -4],
                    ['Ambil foto atau desain grafis utama', -3, -2],
                    ['Tulis caption & cek pratinjau grid', -2, -1],
                    ['Terbitkan konten feed', 0, 0],
                ],
            ],
            [
                'name' => 'Story',
                'description' => 'Rangkaian story interaktif harian.',
                'content_type' => ContentType::Story,
                'items' => [
                    ['Tentukan pesan inti & urutan frame', -2, -2],
                    ['Siapkan visual vertikal & teks singkat', -1, -1],
                    ['Tambahkan stiker polling/tautan', -1, 0],
                    ['Unggah story sesuai jam aktif audiens', 0, 0],
                ],
            ],
            [
                'name' => 'Video',
                'description' => 'Produksi video panjang (YouTube/TikTok/IG) terstruktur.',
                'content_type' => ContentType::Video,
                'items' => [
                    ['Riset topik, kata kunci, & outline', -7, -6],
                    ['Tulis naskah lengkap', -6, -5],
                    ['Siapkan pencahayaan, audio, & rekaman', -4, -3],
                    ['Edit video, B-roll, & takarir', -3, -2],
                    ['Buat thumbnail & optimasi judul', -1, -1],
                    ['Jadwalkan tayang & sematkan komentar', 0, 0],
                ],
            ],
            [
                'name' => 'Thread',
                'description' => 'Utas teks berantai untuk X atau Threads.',
                'content_type' => ContentType::Thread,
                'items' => [
                    ['Rumuskan ide utama & hook pembuka', -4, -3],
                    ['Susun poin berurutan dengan contoh', -3, -2],
                    ['Sunting alur baca & rapikan CTA penutup', -1, -1],
                    ['Publikasikan utas & pantau balasan', 0, 0],
                ],
            ],
        ];

        foreach ($definitions as $tplIndex => $def) {
            $template = ChecklistTemplate::withoutGlobalScope('workspace')->create([
                'workspace_id' => $workspace->id,
                'name' => $def['name'],
                'description' => $def['description'],
                'content_type' => $def['content_type'],
                'sort_order' => $tplIndex + 1,
            ]);

            foreach ($def['items'] as $itemIndex => [$title, $startOffset, $endOffset]) {
                ChecklistTemplateItem::withoutGlobalScope('workspace')->create([
                    'workspace_id' => $workspace->id,
                    'template_id' => $template->id,
                    'title' => $title,
                    'start_offset_days' => $startOffset,
                    'end_offset_days' => $endOffset,
                    'sort_order' => $itemIndex + 1,
                ]);
            }
        }
    }
}

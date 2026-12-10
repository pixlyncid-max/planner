<?php

namespace Database\Seeders;

use App\Enums\ContentFormat;
use App\Enums\ContentStatus;
use App\Enums\Platform;
use App\Enums\SubscriptionPlan;
use App\Enums\UserRole;
use App\Models\Account;
use App\Models\ChecklistItem;
use App\Models\ChecklistTemplate;
use App\Models\Content;
use App\Models\Pillar;
use App\Models\User;
use Illuminate\Database\Seeder;

class DemoDataSeeder extends Seeder
{
    /**
     * Seed prototype demo data: 3 accounts, 5 pillars, checklist templates, and 7 contents.
     */
    public function run(): void
    {
        $demoUser = User::updateOrCreate(
            ['email' => 'user@contentplanner.local'],
            [
                'name' => 'Kopi Senja Team',
                'password' => 'password',
                'role' => UserRole::User,
                'subscription_plan' => SubscriptionPlan::Monthly,
                'subscription_ends_at' => now()->addMonth(),
                'is_active' => true,
                'email_verified_at' => now(),
            ],
        );

        $this->seedChecklistTemplates($demoUser->id);

        if (Account::query()->forUser($demoUser->id)->exists() || Content::query()->forUser($demoUser->id)->exists()) {
            return;
        }

        $kopiIg = Account::create([
            'user_id' => $demoUser->id,
            'name' => 'Kopi Senja',
            'platform' => Platform::Instagram,
            'color' => '#e8883a',
            'weekly_target' => 3,
            'sort_order' => 1,
        ]);

        $kopiTiktok = Account::create([
            'user_id' => $demoUser->id,
            'name' => 'Kopi Senja',
            'platform' => Platform::Tiktok,
            'color' => '#9b6ee8',
            'weekly_target' => 3,
            'sort_order' => 2,
        ]);

        $studioRina = Account::create([
            'user_id' => $demoUser->id,
            'name' => 'Studio Rina',
            'platform' => Platform::Linkedin,
            'color' => '#4a86f0',
            'weekly_target' => 3,
            'sort_order' => 3,
        ]);

        $pillars = [
            'Promosi' => Pillar::firstOrCreate(['user_id' => $demoUser->id, 'name' => 'Promosi'], ['color' => '#e8883a']),
            'Edukasi' => Pillar::firstOrCreate(['user_id' => $demoUser->id, 'name' => 'Edukasi'], ['color' => '#4a86f0']),
            'Portofolio' => Pillar::firstOrCreate(['user_id' => $demoUser->id, 'name' => 'Portofolio'], ['color' => '#9b6ee8']),
            'Personal' => Pillar::firstOrCreate(['user_id' => $demoUser->id, 'name' => 'Personal'], ['color' => '#2fb5a8']),
            'Tren' => Pillar::firstOrCreate(['user_id' => $demoUser->id, 'name' => 'Tren'], ['color' => '#d9b13b']),
        ];

        $items = [
            [
                'account_id' => $kopiIg->id,
                'pillar_id' => $pillars['Promosi']->id,
                'title' => 'Menu baru bulan ini',
                'format' => ContentFormat::Carousel,
                'status' => ContentStatus::Published,
                'publish_at' => '2026-12-08 00:00:00',
                'caption' => 'Kenalkan tiga menu musiman Desember di Kopi Senja, mulai dari Es Kopi Gula Aren Rempah hingga Matcha Oat.',
                'production_notes' => 'Gunakan foto produk dengan pencahayaan hangat.',
            ],
            [
                'account_id' => $kopiIg->id,
                'pillar_id' => $pillars['Edukasi']->id,
                'title' => 'Behind the scene roasting biji',
                'format' => ContentFormat::Reels,
                'status' => ContentStatus::Scheduled,
                'publish_at' => '2026-12-11 00:00:00',
                'caption' => 'Proses roasting batch pagi untuk menjaga aroma dan rasa biji arabika pilihan kami.',
                'production_notes' => 'Ambil close-up biji kopi saat first crack.',
            ],
            [
                'account_id' => $kopiTiktok->id,
                'pillar_id' => $pillars['Edukasi']->id,
                'title' => 'Tips seduh V60 di rumah',
                'format' => ContentFormat::Video,
                'status' => ContentStatus::Review,
                'publish_at' => '2026-12-12 00:00:00',
                'caption' => 'Rasio 1:15 dan suhu air 92 derajat untuk hasil seduh V60 yang bersih dan manis.',
                'production_notes' => 'Tambahkan takarir langkah dan rasio di layar.',
            ],
            [
                'account_id' => $kopiIg->id,
                'pillar_id' => $pillars['Promosi']->id,
                'title' => 'Promo ngopi berdua',
                'format' => ContentFormat::Feed,
                'status' => ContentStatus::Production,
                'publish_at' => '2026-12-13 00:00:00',
                'caption' => null,
                'production_notes' => 'Desain poster promo akhir pekan untuk dua cangkir.',
            ],
            [
                'account_id' => $studioRina->id,
                'pillar_id' => $pillars['Portofolio']->id,
                'title' => 'Studi kasus: rebranding UMKM',
                'format' => ContentFormat::Carousel,
                'status' => ContentStatus::Production,
                'publish_at' => '2026-12-15 00:00:00',
                'caption' => null,
                'production_notes' => 'Sertakan perbandingan sebelum dan sesudah kemasan.',
            ],
            [
                'account_id' => $studioRina->id,
                'pillar_id' => $pillars['Personal']->id,
                'title' => 'Lessons learned freelance 3 tahun',
                'format' => ContentFormat::Thread,
                'status' => ContentStatus::Idea,
                'publish_at' => '2026-12-18 00:00:00',
                'caption' => null,
                'production_notes' => 'Fokus pada manajemen ekspektasi klien dan penetapan harga.',
            ],
            [
                'account_id' => $kopiTiktok->id,
                'pillar_id' => $pillars['Tren']->id,
                'title' => 'Tren kopi 2027',
                'format' => ContentFormat::Video,
                'status' => ContentStatus::Idea,
                'publish_at' => null,
                'caption' => null,
                'production_notes' => 'Riset tren minuman berbasis teh dan kopi fermentasi.',
            ],
        ];

        $positions = [];

        foreach ($items as $item) {
            $statusKey = $item['status']->value;
            $positions[$statusKey] = ($positions[$statusKey] ?? 0) + 1;

            $content = Content::create([
                ...$item,
                'user_id' => $demoUser->id,
                'board_position' => $positions[$statusKey],
            ]);

            $this->seedChecklistForContent($content);
        }
    }

    private function seedChecklistTemplates(int $userId): void
    {
        if (ChecklistTemplate::query()->forUser($userId)->exists()) {
            return;
        }

        $templates = [
            ContentFormat::Reels->value => [
                'Tentukan hook 3 detik pertama',
                'Siapkan shot list',
                'Rekam video vertikal',
                'Edit potongan dan teks',
                'Pilih audio dan ekspor',
            ],
            ContentFormat::Carousel->value => [
                'Tentukan topik dan alur slide',
                'Tulis teks tiap slide',
                'Desain visual slide',
                'Cek keterbacaan di layar kecil',
                'Ekspor seluruh slide',
            ],
            ContentFormat::Feed->value => [
                'Siapkan foto atau ilustrasi utama',
                'Atur komposisi dan warna',
                'Tulis caption dan ajakan bertindak',
                'Cek pratinjau grid',
            ],
            ContentFormat::Story->value => [
                'Tentukan pesan singkat',
                'Siapkan visual vertikal',
                'Tambahkan stiker atau tautan',
            ],
            ContentFormat::Video->value => [
                'Susun outline dan skrip',
                'Siapkan pencahayaan dan audio',
                'Rekam materi utama',
                'Edit video dan takarir',
                'Buat thumbnail dan judul',
            ],
            ContentFormat::Thread->value => [
                'Tulis pembuka yang kuat',
                'Rangkai poin utama berurutan',
                'Sertakan contoh atau data',
                'Periksa alur dan ejaan',
            ],
        ];

        foreach ($templates as $format => $labels) {
            foreach ($labels as $index => $label) {
                ChecklistTemplate::create([
                    'user_id' => $userId,
                    'format' => $format,
                    'label' => $label,
                    'sort_order' => $index + 1,
                ]);
            }
        }
    }

    private function seedChecklistForContent(Content $content): void
    {
        $templates = ChecklistTemplate::query()
            ->where('user_id', $content->user_id)
            ->where('format', $content->format)
            ->orderBy('sort_order')
            ->get();

        $markAllDone = in_array($content->status, [
            ContentStatus::Review,
            ContentStatus::Scheduled,
            ContentStatus::Published,
        ], true);

        foreach ($templates as $index => $template) {
            $isDone = $markAllDone || ($content->status === ContentStatus::Production && $index < 2);

            ChecklistItem::create([
                'content_id' => $content->id,
                'label' => $template->label,
                'is_done' => $isDone,
                'sort_order' => $template->sort_order,
            ]);
        }
    }
}

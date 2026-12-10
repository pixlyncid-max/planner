<?php

namespace App\Actions\Users;

use App\Enums\ContentFormat;
use App\Models\ChecklistTemplate;
use App\Models\Pillar;
use App\Models\User;

class ProvisionUserDefaults
{
    public function handle(User $user): void
    {
        $defaultPillars = [
            'Promosi' => '#e8883a',
            'Edukasi' => '#4a86f0',
            'Portofolio' => '#9b6ee8',
            'Personal' => '#2fb5a8',
            'Tren' => '#d9b13b',
        ];

        foreach ($defaultPillars as $name => $color) {
            Pillar::withoutGlobalScope('workspace')->firstOrCreate(
                ['workspace_id' => $user->workspace_id, 'name' => $name],
                ['user_id' => $user->id, 'color' => $color],
            );
        }

        if (ChecklistTemplate::query()->forUser($user->id)->exists()) {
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

        $rows = [];
        foreach ($templates as $format => $labels) {
            foreach ($labels as $index => $label) {
                $rows[] = [
                    'user_id' => $user->id,
                    'format' => $format,
                    'label' => $label,
                    'sort_order' => $index + 1,
                ];
            }
        }

        ChecklistTemplate::query()->insert($rows);
    }
}

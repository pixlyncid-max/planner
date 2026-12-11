<?php

namespace Database\Seeders;

use App\Models\AppSetting;
use Illuminate\Database\Seeder;

class AppSettingSeeder extends Seeder
{
    public function run(): void
    {
        $defaults = [
            'expiry_notice_days' => '7,3,1,0',
            'grace_days' => '3',
            'expiring_soon_days' => '30',
            'contact_whatsapp' => '',
            'contact_email' => '',
            'deletion_purge_days' => '30',
            'registration_enabled' => '1',
            'token_max_attempts' => '5',
            'token_attempt_window_minutes' => '10',
        ];

        foreach ($defaults as $key => $value) {
            AppSetting::query()->firstOrCreate(
                ['key' => $key],
                ['value' => $value, 'updated_at' => now()],
            );
        }
    }
}

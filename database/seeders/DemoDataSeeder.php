<?php

namespace Database\Seeders;

use App\Actions\Users\ProvisionUserDefaults;
use App\Enums\BillingCycle;
use App\Enums\ContentFormat;
use App\Enums\ContentStatus;
use App\Enums\ContentType;
use App\Enums\EffectsPreference;
use App\Enums\PlanCode;
use App\Enums\Platform;
use App\Enums\RegistrationTokenStatus;
use App\Enums\Role;
use App\Enums\TaskStatus;
use App\Enums\ThemePreference;
use App\Enums\WorkspaceStatus;
use App\Models\Account;
use App\Models\Content;
use App\Models\Pillar;
use App\Models\Plan;
use App\Models\RegistrationToken;
use App\Models\Report;
use App\Models\SubscriptionPeriod;
use App\Models\Task;
use App\Models\User;
use App\Models\Workspace;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        $proPlan = Plan::query()->where('code', PlanCode::Pro->value)->first()
            ?? Plan::factory()->create(['code' => PlanCode::Pro, 'name' => 'Pro']);

        $owner = User::query()->where('email', 'demo@planner.local')->first();

        if ($owner === null) {
            $workspace = Workspace::create([
                'name' => 'Demo Studio Pro',
                'plan_id' => $proPlan->id,
                'billing_cycle' => BillingCycle::Monthly,
                'status' => WorkspaceStatus::Active,
                'expires_on' => now()->addMonths(2)->toDateString(),
            ]);

            $owner = User::create([
                'workspace_id' => $workspace->id,
                'name' => 'Demo Owner',
                'username' => 'demo.owner',
                'email' => 'demo@planner.local',
                'password' => Hash::make('password'),
                'role' => Role::Owner,
                'is_active' => true,
                'must_change_password' => false,
                'theme_preference' => ThemePreference::Dark,
                'effects_preference' => EffectsPreference::Full,
                'email_verified_at' => now(),
            ]);

            SubscriptionPeriod::create([
                'workspace_id' => $workspace->id,
                'plan_id' => $proPlan->id,
                'billing_cycle' => BillingCycle::Monthly,
                'months' => 2,
                'starts_on' => now()->toDateString(),
                'ends_on' => now()->addMonths(2)->toDateString(),
                'created_at' => now(),
            ]);
        } else {
            $workspace = $owner->workspace;
        }

        User::firstOrCreate(
            ['email' => 'member@planner.local'],
            [
                'workspace_id' => $workspace->id,
                'name' => 'Demo Member',
                'username' => 'demo.member',
                'password' => Hash::make('password'),
                'role' => Role::Member,
                'is_active' => true,
                'must_change_password' => false,
                'theme_preference' => ThemePreference::Dark,
                'effects_preference' => EffectsPreference::Full,
                'email_verified_at' => now(),
            ],
        );

        app(ProvisionUserDefaults::class)->handle($owner);

        $accountsData = [
            ['name' => 'Kopi Senja', 'platform' => Platform::Instagram, 'color' => '#e8883a', 'weekly_target' => 3, 'monthly_target' => 12, 'sort_order' => 1],
            ['name' => 'Kopi Senja', 'platform' => Platform::Tiktok, 'color' => '#9b6ee8', 'weekly_target' => 3, 'monthly_target' => 12, 'sort_order' => 2],
            ['name' => 'Studio Rina', 'platform' => Platform::Linkedin, 'color' => '#4a86f0', 'weekly_target' => 3, 'monthly_target' => 12, 'sort_order' => 3],
        ];

        $accounts = [];
        foreach ($accountsData as $data) {
            $accounts[] = Account::withoutGlobalScope('workspace')->firstOrCreate(
                [
                    'workspace_id' => $workspace->id,
                    'name' => $data['name'],
                    'platform' => $data['platform']->value,
                ],
                [
                    'user_id' => $owner->id,
                    'color' => $data['color'],
                    'weekly_target' => $data['weekly_target'],
                    'monthly_target' => $data['monthly_target'],
                    'sort_order' => $data['sort_order'],
                ],
            );
        }

        $pillars = Pillar::withoutGlobalScope('workspace')
            ->where('workspace_id', $workspace->id)
            ->get()
            ->keyBy('name');

        if (Content::withoutGlobalScope('workspace')->where('workspace_id', $workspace->id)->count() === 0) {
            $prototypeContents = [
                [$accounts[0]->id, 'Promosi', 'Menu baru bulan ini', ContentFormat::Carousel, ContentType::Carousel, ContentStatus::Published, '2026-12-08 10:00:00', 1],
                [$accounts[0]->id, 'Edukasi', 'Behind the scene roasting biji', ContentFormat::Reels, ContentType::Reels, ContentStatus::Scheduled, '2026-12-11 10:00:00', 1],
                [$accounts[1]->id, 'Edukasi', 'Tips seduh V60 di rumah', ContentFormat::Video, ContentType::Video, ContentStatus::Review, '2026-12-12 10:00:00', 1],
                [$accounts[0]->id, 'Promosi', 'Promo ngopi berdua', ContentFormat::Feed, ContentType::Feed, ContentStatus::Production, '2026-12-13 10:00:00', 1],
                [$accounts[2]->id, 'Portofolio', 'Studi kasus: rebranding UMKM', ContentFormat::Carousel, ContentType::Carousel, ContentStatus::Production, '2026-12-15 10:00:00', 2],
                [$accounts[2]->id, 'Personal', 'Lessons learned freelance 3 tahun', ContentFormat::Thread, ContentType::Thread, ContentStatus::Idea, '2026-12-18 10:00:00', 1],
                [$accounts[1]->id, 'Tren', 'Tren kopi 2027', ContentFormat::Video, ContentType::Video, ContentStatus::Idea, null, 2],
            ];

            $firstContent = null;
            foreach ($prototypeContents as [$accountId, $pillarName, $title, $format, $contentType, $status, $publishAtRaw, $position]) {
                $publishAt = $publishAtRaw ? CarbonImmutable::parse($publishAtRaw, config('app.timezone')) : null;

                $created = Content::create([
                    'workspace_id' => $workspace->id,
                    'user_id' => $owner->id,
                    'account_id' => $accountId,
                    'pillar_id' => $pillars->get($pillarName)?->id,
                    'title' => $title,
                    'format' => $format,
                    'content_type' => $contentType,
                    'status' => $status,
                    'publish_at' => $publishAt,
                    'publish_date' => $publishAt?->toDateString(),
                    'publish_time' => $publishAt?->format('H:i:s'),
                    'caption' => "Caption untuk {$title}",
                    'board_position' => $position,
                    'created_by' => $owner->id,
                ]);

                $firstContent ??= $created;
            }

            if ($firstContent !== null) {
                Report::create([
                    'workspace_id' => $workspace->id,
                    'account_id' => $firstContent->account_id,
                    'content_id' => $firstContent->id,
                    'pillar_id' => $firstContent->pillar_id,
                    'title' => $firstContent->title,
                    'posted_date' => $firstContent->publish_date?->toDateString() ?? now()->toDateString(),
                    'reach' => 1800,
                    'impressions' => 2400,
                    'likes' => 145,
                    'comments' => 18,
                    'shares' => 9,
                    'saves' => 32,
                    'engagement_rate' => 11.33,
                    'created_by' => $owner->id,
                ]);
            }
        }

        if (Task::withoutGlobalScope('workspace')->where('workspace_id', $workspace->id)->count() === 0) {
            Task::create([
                'workspace_id' => $workspace->id,
                'title' => 'Siapkan jadwal konten minggu depan',
                'status' => TaskStatus::InProgress,
                'start_date' => now()->toDateString(),
                'end_date' => now()->addDays(4)->toDateString(),
                'account_id' => $accounts[0]->id,
                'assigned_to' => $owner->id,
                'sort_order' => 1,
                'created_by' => $owner->id,
            ]);
        }

        // Sample registration tokens for local development (Available, Redeemed, Revoked, Expired)
        $starterPlan = Plan::query()->where('code', PlanCode::Starter->value)->first() ?? $proPlan;
        $sampleTokens = [
            [
                'code' => 'CP-7K2M-9QXF-4T8H',
                'plan_id' => $proPlan->id,
                'billing_cycle' => BillingCycle::Monthly,
                'quantity' => 1,
                'months' => 1,
                'label' => 'Contoh Tersedia (Pro Bulanan)',
                'valid_until' => now()->addDays(30)->toDateString(),
                'status' => RegistrationTokenStatus::Available,
            ],
            [
                'code' => 'CP-3NQD-8WJA-2VRC',
                'plan_id' => $starterPlan->id,
                'billing_cycle' => BillingCycle::Yearly,
                'quantity' => 1,
                'months' => 12,
                'label' => 'Contoh Terpakai (Demo Owner)',
                'valid_until' => null,
                'status' => RegistrationTokenStatus::Redeemed,
                'redeemed_at' => now()->subDays(2),
                'redeemed_by' => $owner->id,
                'workspace_id' => $workspace->id,
            ],
            [
                'code' => 'CP-5HPZ-6YBM-8KXE',
                'plan_id' => $starterPlan->id,
                'billing_cycle' => BillingCycle::Monthly,
                'quantity' => 1,
                'months' => 1,
                'label' => 'Contoh Dicabut',
                'valid_until' => now()->addDays(14)->toDateString(),
                'status' => RegistrationTokenStatus::Revoked,
                'revoked_at' => now()->subDay(),
                'revoke_reason' => 'Salah buat paket',
            ],
            [
                'code' => 'CP-9VTR-4MNC-7WJD',
                'plan_id' => $proPlan->id,
                'billing_cycle' => BillingCycle::Yearly,
                'quantity' => 1,
                'months' => 12,
                'label' => 'Contoh Kedaluwarsa',
                'valid_until' => now()->subDays(3)->toDateString(),
                'status' => RegistrationTokenStatus::Available,
            ],
        ];

        foreach ($sampleTokens as $tokenData) {
            RegistrationToken::firstOrCreate(
                ['code' => $tokenData['code']],
                $tokenData,
            );
        }
    }
}

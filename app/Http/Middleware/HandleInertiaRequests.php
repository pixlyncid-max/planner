<?php

namespace App\Http\Middleware;

use App\Http\Resources\AccountResource;
use App\Models\Account;
use App\Models\Content;
use App\Services\WeeklyTargetProgress;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role->value,
                    'themePreference' => $user->theme_preference?->value ?? 'system',
                ] : null,
            ],
            'subscription' => fn () => $user && ! $user->isAdmin() ? [
                'plan' => $user->workspace?->billing_cycle?->value,
                'planLabel' => $user->workspace?->billing_cycle?->label() ?? 'Belum ada paket',
                'endsAt' => $user->workspace?->expires_on?->format('Y-m-d'),
                'endsAtLabel' => $user->workspace?->expires_on
                    ? $this->formatIndonesianDate(CarbonImmutable::instance($user->workspace->expires_on))
                    : null,
                'isActive' => $user->hasActiveSubscription(),
                'isReadOnly' => ! $user->hasActiveSubscription(),
            ] : null,
            'accounts' => fn () => $user && ! $user->isAdmin()
                ? (function () use ($request, $user) {
                    $weeklyCounts = app(WeeklyTargetProgress::class)->countsByAccount($user->workspace_id);
                    $accounts = Account::query()
                        ->active()
                        ->withCount('contents')
                        ->orderBy('sort_order')
                        ->orderBy('id')
                        ->get()
                        ->each(function (Account $account) use ($weeklyCounts): void {
                            $account->setAttribute('weekly_count', $weeklyCounts->get($account->id, 0));
                        });

                    return AccountResource::collection($accounts)->resolve($request);
                })()
                : [],
            'totalContentCount' => fn () => $user && ! $user->isAdmin()
                ? Content::query()
                    ->whereHas('account', fn ($q) => $q->active())
                    ->count()
                : 0,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'deletedContentId' => fn () => $request->session()->get('deleted_content_id'),
                'toggledTask' => fn () => $request->session()->get('toggled_task'),
            ],
            'backupStatus' => fn () => $user ? $this->resolveBackupStatus() : null,
        ];
    }

    /**
     * @return array{lastBackupLabel: string|null, needsReminder: bool}
     */
    private function resolveBackupStatus(): array
    {
        $directory = storage_path('app/backups');
        $latestTimestamp = null;

        if (File::isDirectory($directory)) {
            $latestBackup = collect(File::files($directory))
                ->filter(fn ($file) => $file->getExtension() === 'json')
                ->sortByDesc(fn ($file) => $file->getMTime())
                ->first();

            if ($latestBackup) {
                $latestTimestamp = CarbonImmutable::createFromTimestamp($latestBackup->getMTime());
            }

            $lastExportFile = $directory.DIRECTORY_SEPARATOR.'.last-export';
            if (File::exists($lastExportFile)) {
                $exportedAt = CarbonImmutable::parse(trim((string) File::get($lastExportFile)));
                if ($latestTimestamp === null || $exportedAt->greaterThan($latestTimestamp)) {
                    $latestTimestamp = $exportedAt;
                }
            }
        }

        $label = $latestTimestamp
            ? $this->formatIndonesianDate($latestTimestamp)
            : null;

        $needsReminder = $latestTimestamp === null || $latestTimestamp->lt(now()->subDays(7));

        return [
            'lastBackupLabel' => $label,
            'needsReminder' => $needsReminder,
        ];
    }

    private function formatIndonesianDate(CarbonImmutable $date): string
    {
        $months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

        return $date->format('d').' '.$months[$date->month - 1].' '.$date->format('Y');
    }
}

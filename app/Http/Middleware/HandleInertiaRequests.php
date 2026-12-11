<?php

namespace App\Http\Middleware;

use App\Enums\AnnouncementLevel;
use App\Features\Notifications\Queries\ActiveAnnouncementsForUser;
use App\Http\Resources\AccountResource;
use App\Models\Account;
use App\Models\AppSetting;
use App\Models\Content;
use App\Services\WeeklyTargetProgress;
use App\Support\PlanLimits;
use App\Support\SubscriptionState;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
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
        $cachedAnnouncements = null;
        $getAnnouncements = function () use ($user, &$cachedAnnouncements) {
            if ($cachedAnnouncements === null) {
                $cachedAnnouncements = $user && ! $user->isAdmin()
                    ? app(ActiveAnnouncementsForUser::class)->handle($user)
                    : collect();
            }

            return $cachedAnnouncements;
        };

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'username' => $user->username,
                    'email' => $user->email,
                    'role' => $user->role->value,
                    'themePreference' => $user->theme_preference?->value ?? 'system',
                    'effectsPreference' => $user->effects_preference?->value ?? 'full',
                ] : null,
            ],
            'impersonation' => fn () => $request->session()->has('impersonation') && $user
                ? (function () use ($request, $user) {
                    $imp = $request->session()->get('impersonation');
                    $elapsed = max(0, now()->timestamp - (int) ($imp['last_activity_at'] ?? now()->timestamp));
                    $remainingMinutes = max(1, (int) ceil((1800 - $elapsed) / 60));

                    return [
                        'adminName' => (string) ($imp['admin_name'] ?? 'Admin'),
                        'targetName' => $user->name,
                        'workspaceName' => $user->workspace?->name ?? '-',
                        'mode' => (string) ($imp['mode'] ?? 'read_only'),
                        'modeLabel' => ($imp['mode'] ?? 'read_only') === 'can_edit' ? 'Bisa ubah' : 'Hanya lihat',
                        'reason' => (string) ($imp['reason'] ?? ''),
                        'remainingMinutes' => $remainingMinutes,
                    ];
                })()
                : null,
            'subscription' => fn () => $user && ! $user->isAdmin() && $user->workspace
                ? (function () use ($user) {
                    $workspace = $user->workspace()->with('plan')->first();
                    $state = app(SubscriptionState::class)->evaluate($workspace);
                    $contact = app(PlanLimits::class)->adminContact();

                    return [
                        'status' => $state['status'],
                        'statusLabel' => $state['label'],
                        'plan' => $workspace->billing_cycle?->value,
                        'planCode' => $workspace->plan?->code?->value,
                        'planName' => $workspace->plan?->name ?? 'Starter',
                        'planLabel' => $workspace->billing_cycle?->label() ?? 'Bulanan',
                        'endsAt' => $state['endsOn']?->format('Y-m-d'),
                        'endsAtLabel' => $state['endsOn']
                            ? $this->formatIndonesianDate($state['endsOn'])
                            : null,
                        'daysLeft' => $state['daysRemaining'],
                        'isExpiringSoon' => $state['isExpiringSoon'],
                        'isGrace' => $state['isGrace'],
                        'isActive' => $state['canWrite'],
                        'isReadOnly' => $state['isReadOnly'],
                        'canManageTeam' => $user->isOwner() && (bool) ($workspace->plan?->can_add_members ?? false),
                        'adminContact' => $contact,
                    ];
                })()
                : null,
            'importantAnnouncements' => fn () => $user && ! $user->isAdmin()
                ? $getAnnouncements()
                    ->filter(fn ($a) => ! $a->is_read && $a->level === AnnouncementLevel::Important)
                    ->values()
                    ->map(fn ($a) => [
                        'id' => $a->id,
                        'title' => $a->title,
                        'body' => $a->body,
                    ])
                    ->all()
                : [],
            'popupAnnouncements' => fn () => $user && ! $user->isAdmin()
                ? $getAnnouncements()
                    ->filter(fn ($a) => ! $a->is_read)
                    ->values()
                    ->map(fn ($a) => [
                        'id' => $a->id,
                        'title' => $a->title,
                        'body' => $a->body,
                        'level' => $a->level->value,
                        'levelLabel' => $a->level->label(),
                    ])
                    ->all()
                : [],
            'notifications' => fn () => $user && ! $user->isAdmin()
                ? (function () use ($user, $getAnnouncements) {
                    $announcements = $getAnnouncements();
                    $unreadAnnouncementsCount = $announcements->where('is_read', false)->count();
                    $dbNotifications = $user->notifications()
                        ->latest()
                        ->limit(10)
                        ->get()
                        ->map(fn ($n) => [
                            'id' => $n->id,
                            'kind' => $n->data['kind'] ?? 'announcement',
                            'title' => $n->data['title'] ?? 'Pemberitahuan',
                            'body' => $n->data['body'] ?? '',
                            'readAt' => $n->read_at?->toIso8601String(),
                            'relativeTime' => $n->created_at?->diffForHumans() ?? '',
                        ]);

                    $announcementEntries = $announcements->take(5)->map(fn ($a) => [
                        'id' => 'announcement-'.$a->id,
                        'kind' => $a->level === AnnouncementLevel::Important ? 'announcement_important' : 'announcement',
                        'title' => $a->title,
                        'body' => $a->body,
                        'readAt' => $a->is_read ? now()->toIso8601String() : null,
                        'relativeTime' => $a->created_at?->diffForHumans() ?? '',
                    ]);

                    return [
                        'unreadCount' => $user->unreadNotifications()->count() + $unreadAnnouncementsCount,
                        'latest' => $announcementEntries->concat($dbNotifications)->take(10)->values(),
                    ];
                })()
                : ['unreadCount' => 0, 'latest' => []],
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
                'status' => fn () => $request->session()->get('status'),
                'deletedContentId' => fn () => $request->session()->get('deleted_content_id'),
                'toggledTask' => fn () => $request->session()->get('toggled_task'),
            ],
            'backupStatus' => fn () => $user ? $this->resolveBackupStatus() : null,
            'androidApp' => fn () => (function (): array {
                $path = AppSetting::getValue('android_apk_path');

                return [
                    'available' => $path !== null && $path !== '' && Storage::disk('local')->exists($path),
                    'downloadUrl' => '/download/android',
                ];
            })(),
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

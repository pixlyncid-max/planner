<?php

namespace App\Features\Notifications\Controllers;

use App\Features\Notifications\Queries\ActiveAnnouncementsForUser;
use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\AnnouncementRead;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    public function index(Request $request, ActiveAnnouncementsForUser $announcementsQuery): Response
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $announcements = $announcementsQuery->handle($user)->map(fn (Announcement $a) => [
            'id' => 'announcement-'.$a->id,
            'announcementId' => $a->id,
            'kind' => $a->level->value === 'important' ? 'announcement_important' : 'announcement',
            'title' => $a->title,
            'body' => $a->body,
            'readAt' => $a->is_read ? now()->toIso8601String() : null,
            'relativeTime' => $a->created_at?->diffForHumans() ?? '',
        ]);

        $notifications = $user
            ->notifications()
            ->latest()
            ->limit(50)
            ->get()
            ->map(fn ($notification) => [
                'id' => $notification->id,
                'announcementId' => null,
                'kind' => $notification->data['kind'] ?? 'announcement',
                'title' => $notification->data['title'] ?? 'Pemberitahuan',
                'body' => $notification->data['body'] ?? '',
                'readAt' => $notification->read_at?->toIso8601String(),
                'relativeTime' => $notification->created_at?->diffForHumans() ?? '',
            ]);

        return Inertia::render('Notifications/Index', [
            'notificationsList' => $announcements->concat($notifications)->values(),
        ]);
    }

    public function markRead(Request $request, string $id): RedirectResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);

        if (str_starts_with($id, 'announcement-')) {
            $announcementId = (int) substr($id, strlen('announcement-'));
            AnnouncementRead::query()->firstOrCreate(
                ['announcement_id' => $announcementId, 'user_id' => $user->id],
                ['read_at' => now()],
            );

            return back();
        }

        $notification = $user->notifications()->whereKey($id)->firstOrFail();
        $notification->markAsRead();

        return back();
    }

    public function markAnnouncementRead(Request $request, Announcement $announcement, ActiveAnnouncementsForUser $announcementsQuery): RedirectResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $allowed = $announcementsQuery->handle($user)->contains('id', $announcement->id);
        abort_unless($allowed, 404);

        AnnouncementRead::query()->firstOrCreate(
            ['announcement_id' => $announcement->id, 'user_id' => $user->id],
            ['read_at' => now()],
        );

        return back();
    }

    public function markAllRead(Request $request, ActiveAnnouncementsForUser $announcementsQuery): RedirectResponse
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $user->unreadNotifications()->update(['read_at' => now()]);

        foreach ($announcementsQuery->handle($user) as $announcement) {
            if (! $announcement->is_read) {
                AnnouncementRead::query()->firstOrCreate(
                    ['announcement_id' => $announcement->id, 'user_id' => $user->id],
                    ['read_at' => now()],
                );
            }
        }

        return back()->with('success', 'Semua pemberitahuan ditandai sudah dibaca');
    }
}

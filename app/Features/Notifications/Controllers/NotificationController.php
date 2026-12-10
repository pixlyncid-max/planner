<?php

namespace App\Features\Notifications\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    public function index(Request $request): Response
    {
        $notifications = $request->user()
            ->notifications()
            ->latest()
            ->limit(50)
            ->get()
            ->map(fn ($notification) => [
                'id' => $notification->id,
                'kind' => $notification->data['kind'] ?? 'announcement',
                'title' => $notification->data['title'] ?? 'Pemberitahuan',
                'body' => $notification->data['body'] ?? '',
                'readAt' => $notification->read_at?->toIso8601String(),
                'relativeTime' => $notification->created_at?->diffForHumans() ?? '',
            ])
            ->values();

        return Inertia::render('Notifications/Index', [
            'notificationsList' => $notifications,
        ]);
    }

    public function markRead(Request $request, string $id): RedirectResponse
    {
        $notification = $request->user()->notifications()->whereKey($id)->firstOrFail();
        $notification->markAsRead();

        return back();
    }

    public function markAllRead(Request $request): RedirectResponse
    {
        $request->user()->unreadNotifications()->update(['read_at' => now()]);

        return back()->with('success', 'Semua pemberitahuan ditandai sudah dibaca');
    }
}

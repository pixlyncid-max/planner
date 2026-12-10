<?php

namespace App\Features\Admin\Announcements\Controllers;

use App\Enums\AnnouncementLevel;
use App\Features\Admin\Announcements\Requests\StoreAnnouncementRequest;
use App\Features\Admin\Announcements\Resources\AnnouncementResource;
use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\Plan;
use App\Models\Workspace;
use App\Support\ActivityLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AnnouncementController extends Controller
{
    public function index(Request $request): Response
    {
        $announcements = Announcement::query()
            ->with(['targetPlan', 'targetWorkspace' => fn ($q) => $q->withTrashed()])
            ->withCount('reads')
            ->orderByDesc('id')
            ->get();

        return Inertia::render('Admin/Announcements/Index', [
            'announcements' => AnnouncementResource::collection($announcements)->resolve($request),
            'plans' => Plan::query()->orderBy('sort_order')->get(['id', 'name'])
                ->map(fn (Plan $p) => ['id' => $p->id, 'name' => $p->name])->all(),
            'workspaces' => Workspace::query()->orderBy('name')->get(['id', 'name'])
                ->map(fn (Workspace $w) => ['id' => $w->id, 'name' => $w->name])->all(),
            'levels' => collect(AnnouncementLevel::cases())->map(fn (AnnouncementLevel $l) => [
                'value' => $l->value,
                'label' => $l->label(),
            ])->all(),
        ]);
    }

    public function store(StoreAnnouncementRequest $request, ActivityLogger $activityLogger): RedirectResponse
    {
        $validated = $request->validated();
        $validated['target_plan_id'] = $validated['target'] === 'plan' ? $validated['target_plan_id'] : null;
        $validated['target_workspace_id'] = $validated['target'] === 'workspace' ? $validated['target_workspace_id'] : null;
        $validated['starts_at'] = ! empty($validated['starts_at']) ? $validated['starts_at'] : now();
        $validated['created_by'] = $request->user()?->id;

        $announcement = Announcement::create($validated);

        $activityLogger->log(
            workspaceId: null,
            actor: $request->user(),
            event: 'announcement.created',
            description: "Pengumuman \"{$announcement->title}\" dibuat",
            subjectType: 'announcement',
            subjectId: $announcement->id,
        );

        return back()->with('success', 'Pengumuman disimpan.');
    }

    public function update(StoreAnnouncementRequest $request, Announcement $announcement, ActivityLogger $activityLogger): RedirectResponse
    {
        $validated = $request->validated();
        $validated['target_plan_id'] = $validated['target'] === 'plan' ? $validated['target_plan_id'] : null;
        $validated['target_workspace_id'] = $validated['target'] === 'workspace' ? $validated['target_workspace_id'] : null;
        $validated['starts_at'] = ! empty($validated['starts_at']) ? $validated['starts_at'] : ($announcement->starts_at ?? now());

        $announcement->update($validated);

        $activityLogger->log(
            workspaceId: null,
            actor: $request->user(),
            event: 'announcement.updated',
            description: "Pengumuman \"{$announcement->title}\" diperbarui",
            subjectType: 'announcement',
            subjectId: $announcement->id,
        );

        return back()->with('success', 'Pengumuman diperbarui.');
    }

    public function destroy(Request $request, Announcement $announcement, ActivityLogger $activityLogger): RedirectResponse
    {
        $title = $announcement->title;
        $id = $announcement->id;
        $announcement->delete();

        $activityLogger->log(
            workspaceId: null,
            actor: $request->user(),
            event: 'announcement.deleted',
            description: "Pengumuman \"{$title}\" dihapus",
            subjectType: 'announcement',
            subjectId: $id,
        );

        return back()->with('success', 'Pengumuman dihapus.');
    }
}

<?php

namespace App\Features\Admin\ActivityLog\Controllers;

use App\Features\Admin\ActivityLog\Resources\ActivityLogResource;
use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\User;
use App\Models\Workspace;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ActivityLogController extends Controller
{
    public function index(Request $request): Response
    {
        $workspaceId = $request->query('pelanggan') ? (int) $request->query('pelanggan') : null;
        $userId = $request->query('pengguna') ? (int) $request->query('pengguna') : null;
        $event = trim((string) $request->query('jenis', ''));
        $from = trim((string) $request->query('dari', ''));
        $to = trim((string) $request->query('sampai', ''));

        $query = ActivityLog::query()
            ->with(['workspace', 'actor', 'impersonator'])
            ->orderByDesc('created_at')
            ->orderByDesc('id');

        if ($workspaceId) {
            $query->where('workspace_id', $workspaceId);
        }

        if ($userId) {
            $query->where(function ($q) use ($userId): void {
                $q->where('user_id', $userId)
                    ->orWhere('impersonator_id', $userId);
            });
        }

        if ($event !== '') {
            $query->where('event', 'like', $event.'%');
        }

        if ($from !== '') {
            $query->where('created_at', '>=', CarbonImmutable::parse($from)->startOfDay());
        }

        if ($to !== '') {
            $query->where('created_at', '<=', CarbonImmutable::parse($to)->endOfDay());
        }

        $logs = $query->paginate(30)->withQueryString();

        return Inertia::render('Admin/ActivityLogs/Index', [
            'logs' => ActivityLogResource::collection($logs->items())->resolve($request),
            'pagination' => [
                'currentPage' => $logs->currentPage(),
                'lastPage' => $logs->lastPage(),
                'total' => $logs->total(),
            ],
            'filters' => [
                'pelanggan' => $workspaceId ? (string) $workspaceId : '',
                'pengguna' => $userId ? (string) $userId : '',
                'jenis' => $event,
                'dari' => $from,
                'sampai' => $to,
            ],
            'workspaces' => Workspace::withTrashed()->orderBy('name')->get(['id', 'name'])
                ->map(fn (Workspace $w) => ['id' => $w->id, 'name' => $w->name])->all(),
            'users' => User::withTrashed()->orderBy('name')->get(['id', 'name'])
                ->map(fn (User $u) => ['id' => $u->id, 'name' => $u->name])->all(),
            'eventGroups' => [
                ['value' => 'auth.', 'label' => 'Login & Autentikasi'],
                ['value' => 'payment.', 'label' => 'Pembayaran'],
                ['value' => 'customer.', 'label' => 'Pelanggan'],
                ['value' => 'impersonation.', 'label' => 'Impersonate'],
                ['value' => 'team.', 'label' => 'Tim'],
                ['value' => 'data.', 'label' => 'Ekspor Data'],
                ['value' => 'plan.', 'label' => 'Paket & Harga'],
                ['value' => 'coupon.', 'label' => 'Kupon'],
                ['value' => 'announcement.', 'label' => 'Pengumuman'],
                ['value' => 'settings.', 'label' => 'Pengaturan'],
            ],
        ]);
    }

    public function show(Request $request, int $workspace): Response
    {
        $targetWorkspace = Workspace::withTrashed()->findOrFail($workspace);

        $logs = ActivityLog::query()
            ->where('workspace_id', $targetWorkspace->id)
            ->with(['workspace', 'actor', 'impersonator'])
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(30)
            ->withQueryString();

        return Inertia::render('Admin/ActivityLogs/Show', [
            'workspace' => [
                'id' => $targetWorkspace->id,
                'name' => $targetWorkspace->name,
            ],
            'logs' => ActivityLogResource::collection($logs->items())->resolve($request),
            'pagination' => [
                'currentPage' => $logs->currentPage(),
                'lastPage' => $logs->lastPage(),
                'total' => $logs->total(),
            ],
        ]);
    }
}

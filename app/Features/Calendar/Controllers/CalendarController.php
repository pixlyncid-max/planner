<?php

namespace App\Features\Calendar\Controllers;

use App\Enums\ContentStatus;
use App\Features\Calendar\Queries\CalendarMonthQuery;
use App\Features\Contents\Resources\ContentResource;
use App\Features\Tasks\Resources\TaskResource;
use App\Http\Controllers\Controller;
use App\Models\Pillar;
use App\Models\Task;
use App\Support\PlanLimits;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CalendarController extends Controller
{
    public function index(
        Request $request,
        CalendarMonthQuery $query,
        PlanLimits $planLimits,
    ): Response {
        $rawMonth = $request->query('bulan');
        $activeMonth = (is_string($rawMonth) && preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $rawMonth) === 1)
            ? $rawMonth
            : now()->format('Y-m');

        $activeAccountId = $query->resolveActiveAccountId($request->query('akun'));
        $activeStatuses = $query->resolveStatuses($request->query('status'));

        $result = $query->execute($activeMonth, $activeAccountId, $activeStatuses);
        $workspace = $request->user()->workspace()->with('plan')->first();

        $monthAnchor = CarbonImmutable::createFromFormat('Y-m-d', "{$activeMonth}-01") ?: now()->startOfMonth();
        $gridStart = $monthAnchor->startOfMonth()->startOfWeek(CarbonImmutable::MONDAY)->toDateString();
        $gridEnd = $monthAnchor->endOfMonth()->endOfWeek(CarbonImmutable::SUNDAY)->toDateString();

        $tasksQuery = Task::query()
            ->with(['account', 'content', 'assignee'])
            ->whereDate('start_date', '<=', $gridEnd)
            ->whereDate('end_date', '>=', $gridStart)
            ->orderBy('end_date')
            ->orderBy('id');

        if ($activeAccountId !== null) {
            $tasksQuery->where('account_id', $activeAccountId);
        }

        return Inertia::render('Calendar/Index', [
            'activeMonth' => $activeMonth,
            'activeAccountId' => $activeAccountId,
            'activeStatuses' => array_map(fn (ContentStatus $s) => $s->value, $activeStatuses),
            'contents' => ContentResource::collection($result['gridContents'])->resolve($request),
            'unscheduledContents' => ContentResource::collection($result['unscheduledContents'])->resolve($request),
            'tasks' => TaskResource::collection($tasksQuery->get())->resolve($request),
            'monthSummary' => $result['monthSummary'],
            'pillars' => Pillar::query()
                ->active()
                ->orderBy('name')
                ->get(['id', 'name', 'color']),
            'canAddContent' => $workspace ? $planLimits->canAddContent($workspace) : false,
            'contentLimitMessage' => $workspace ? $planLimits->contentLimitMessage($workspace) : '',
        ]);
    }
}

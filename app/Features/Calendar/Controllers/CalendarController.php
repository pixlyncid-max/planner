<?php

namespace App\Features\Calendar\Controllers;

use App\Enums\ContentStatus;
use App\Features\Calendar\Queries\CalendarMonthQuery;
use App\Features\Contents\Resources\ContentResource;
use App\Http\Controllers\Controller;
use App\Models\Pillar;
use App\Support\PlanLimits;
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

        return Inertia::render('Calendar/Index', [
            'activeMonth' => $activeMonth,
            'activeAccountId' => $activeAccountId,
            'activeStatuses' => array_map(fn (ContentStatus $s) => $s->value, $activeStatuses),
            'contents' => ContentResource::collection($result['gridContents'])->resolve($request),
            'unscheduledContents' => ContentResource::collection($result['unscheduledContents'])->resolve($request),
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

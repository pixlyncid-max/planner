<?php

namespace App\Features\Reports\Controllers;

use App\Features\Reports\Actions\DeleteReport;
use App\Features\Reports\Actions\SaveReport;
use App\Features\Reports\Queries\ReportAnalyticsQuery;
use App\Features\Reports\Requests\StoreReportRequest;
use App\Features\Reports\Requests\UpdateReportRequest;
use App\Features\Reports\Resources\ReportResource;
use App\Http\Controllers\Controller;
use App\Models\Pillar;
use App\Models\Report;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function index(Request $request, ReportAnalyticsQuery $query): Response
    {
        $activeAccountId = $query->resolveActiveAccountId($request->query('akun'));
        $range = $query->resolveDateRange(
            $request->query('periode'),
            $request->query('dari'),
            $request->query('sampai'),
        );

        $analytics = $query->execute($range['from'], $range['to'], $activeAccountId);

        $rawContentId = $request->query('konten');
        $selectedContentId = is_numeric($rawContentId) ? (int) $rawContentId : null;

        return Inertia::render('Reports/Index', [
            'activeAccountId' => $activeAccountId,
            'period' => $range['period'],
            'dateFrom' => $range['from'],
            'dateTo' => $range['to'],
            'selectedContentId' => $selectedContentId,
            'reports' => ReportResource::collection($analytics['reports'])->resolve($request),
            'summary' => $analytics['summary'],
            'trendData' => $analytics['trendData'],
            'pillarData' => $analytics['pillarData'],
            'accountComparison' => $analytics['accountComparison'],
            'publishedContents' => $query->publishedContents(),
            'pillars' => Pillar::query()
                ->active()
                ->orderBy('name')
                ->get(['id', 'name', 'color']),
        ]);
    }

    public function store(StoreReportRequest $request, SaveReport $action): RedirectResponse
    {
        $this->authorize('create', Report::class);

        $action->handle($request->user(), $request->validated());

        return back()->with('success', 'Report disimpan');
    }

    public function update(UpdateReportRequest $request, Report $report, SaveReport $action): RedirectResponse
    {
        $this->authorize('update', $report);

        $action->handle($request->user(), $request->validated(), $report);

        return back()->with('success', 'Report disimpan');
    }

    public function destroy(Report $report, DeleteReport $action): RedirectResponse
    {
        $this->authorize('delete', $report);

        $action->handle($report);

        return back()->with('success', 'Report dihapus');
    }
}

<?php

namespace App\Features\Dashboard\Controllers;

use App\Features\Dashboard\Queries\ContentStatusSummaryQuery;
use App\Features\Dashboard\Queries\PerformanceTrendQuery;
use App\Features\Dashboard\Queries\TargetProgressQuery;
use App\Features\Dashboard\Queries\TopWorstReportsQuery;
use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Content;
use App\Models\Report;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(
        Request $request,
        ContentStatusSummaryQuery $statusQuery,
        TargetProgressQuery $targetQuery,
        PerformanceTrendQuery $trendQuery,
        TopWorstReportsQuery $rankingQuery,
    ): Response {
        $rawAccountId = $request->query('akun');
        $activeAccountId = null;

        if (is_numeric($rawAccountId)) {
            $candidateId = (int) $rawAccountId;
            if (Account::query()->active()->whereKey($candidateId)->exists()) {
                $activeAccountId = $candidateId;
            }
        }

        $period = (int) $request->query('periode', 30);
        if (! in_array($period, [7, 30, 90], true)) {
            $period = 30;
        }

        $metric = (string) $request->query('metrik', 'reach');
        $rankingMetric = (string) $request->query('ranking_metrik', 'engagement_rate');

        $isNewWorkspace = Account::query()->active()->count() === 0
            && Content::query()->count() === 0
            && Report::query()->count() === 0;

        return Inertia::render('Dashboard/Index', [
            'activeAccountId' => $activeAccountId,
            'isNewWorkspace' => $isNewWorkspace,
            'statusSummary' => $statusQuery->execute($activeAccountId),
            'targetProgress' => $targetQuery->execute($activeAccountId),
            'performanceTrend' => $trendQuery->execute($period, $metric, $activeAccountId),
            'ranking' => $rankingQuery->execute($period, $rankingMetric, $activeAccountId),
        ]);
    }
}

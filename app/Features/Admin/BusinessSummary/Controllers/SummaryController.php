<?php

namespace App\Features\Admin\BusinessSummary\Controllers;

use App\Enums\PaymentMethod;
use App\Features\Admin\BusinessSummary\Queries\BusinessMetricsQuery;
use App\Features\Admin\BusinessSummary\Queries\ExpiringWorkspacesQuery;
use App\Features\Admin\BusinessSummary\Queries\MonthlyRevenueSeriesQuery;
use App\Features\Admin\BusinessSummary\Queries\PlanBreakdownQuery;
use App\Features\Admin\Plans\Resources\AdminPlanResource;
use App\Http\Controllers\Controller;
use App\Models\Plan;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SummaryController extends Controller
{
    public function index(
        Request $request,
        BusinessMetricsQuery $metricsQuery,
        MonthlyRevenueSeriesQuery $seriesQuery,
        ExpiringWorkspacesQuery $expiringQuery,
        PlanBreakdownQuery $breakdownQuery,
    ): Response {
        $plans = Plan::query()->with('prices')->orderBy('sort_order')->get();

        return Inertia::render('Admin/Summary/Index', [
            'metrics' => $metricsQuery->handle(),
            'series' => $seriesQuery->handle(),
            'expiringWorkspaces' => $expiringQuery->handle(),
            'breakdown' => $breakdownQuery->handle(),
            'plans' => AdminPlanResource::collection($plans)->resolve($request),
            'methods' => collect(PaymentMethod::cases())->map(fn (PaymentMethod $m) => [
                'value' => $m->value,
                'label' => $m->label(),
            ])->all(),
        ]);
    }
}

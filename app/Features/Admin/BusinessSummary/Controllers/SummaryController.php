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
use App\Models\RegistrationToken;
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
        $today = now()->toDateString();

        $tokenRow = RegistrationToken::query()
            ->selectRaw("
                SUM(CASE WHEN status = 'available' AND (valid_until IS NULL OR valid_until >= ?) THEN 1 ELSE 0 END) AS available_count,
                SUM(CASE WHEN status = 'available' AND valid_until < ? THEN 1 ELSE 0 END) AS expired_count,
                SUM(CASE WHEN status = 'redeemed' THEN 1 ELSE 0 END) AS redeemed_count,
                SUM(CASE WHEN status = 'revoked' THEN 1 ELSE 0 END) AS revoked_count
            ", [$today, $today])
            ->first();

        return Inertia::render('Admin/Summary/Index', [
            'metrics' => $metricsQuery->handle(),
            'series' => $seriesQuery->handle(),
            'expiringWorkspaces' => $expiringQuery->handle(),
            'breakdown' => $breakdownQuery->handle(),
            'tokenStats' => [
                'available' => (int) ($tokenRow->available_count ?? 0),
                'redeemed' => (int) ($tokenRow->redeemed_count ?? 0),
                'expired' => (int) ($tokenRow->expired_count ?? 0),
                'revoked' => (int) ($tokenRow->revoked_count ?? 0),
            ],
            'plans' => AdminPlanResource::collection($plans)->resolve($request),
            'methods' => collect(PaymentMethod::cases())->map(fn (PaymentMethod $m) => [
                'value' => $m->value,
                'label' => $m->label(),
            ])->all(),
        ]);
    }
}

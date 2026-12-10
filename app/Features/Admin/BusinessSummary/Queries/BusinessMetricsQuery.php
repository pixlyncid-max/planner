<?php

namespace App\Features\Admin\BusinessSummary\Queries;

use App\Enums\PaymentStatus;
use App\Enums\WorkspaceStatus;
use App\Models\AppSetting;
use App\Models\Payment;
use App\Models\Workspace;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;

class BusinessMetricsQuery
{
    /**
     * @return array{
     *     paidActive: int,
     *     expiringSoon: int,
     *     expiringSoonDays: int,
     *     expired: int,
     *     revenueThisMonth: int,
     *     revenueLastMonth: int,
     *     mrr: int,
     *     churnRate: float,
     *     churnDueCount: int,
     *     churnedCount: int
     * }
     */
    public function handle(?CarbonInterface $referenceDate = null): array
    {
        $timezone = (string) config('app.timezone', 'Asia/Jakarta');
        $today = $referenceDate
            ? CarbonImmutable::instance($referenceDate)->setTimezone($timezone)->startOfDay()
            : CarbonImmutable::now($timezone)->startOfDay();
        $todayStr = $today->toDateString();

        $expiringSoonDays = max(1, (int) (AppSetting::getValue('expiring_soon_days', '30') ?? '30'));
        $graceDays = max(0, (int) (AppSetting::getValue('grace_days', '3') ?? '3'));

        $paidActive = (int) DB::table('subscription_periods as p')
            ->join('workspaces as w', 'w.id', '=', 'p.workspace_id')
            ->join('payments as pay', 'pay.id', '=', 'p.payment_id')
            ->where('w.status', WorkspaceStatus::Active->value)
            ->whereNull('w.deleted_at')
            ->where('p.starts_on', '<=', $todayStr)
            ->where('p.ends_on', '>=', $todayStr)
            ->where('pay.status', PaymentStatus::Paid->value)
            ->where('pay.total_amount', '>', 0)
            ->distinct()
            ->count('w.id');

        $expiringSoon = Workspace::query()
            ->where('status', WorkspaceStatus::Active->value)
            ->whereBetween('expires_on', [$todayStr, $today->addDays($expiringSoonDays)->toDateString()])
            ->count();

        $expired = Workspace::query()
            ->where('status', WorkspaceStatus::Active->value)
            ->where(function ($query) use ($todayStr): void {
                $query->whereNull('expires_on')
                    ->orWhere('expires_on', '<', $todayStr);
            })
            ->count();

        $thisMonthStart = $today->startOfMonth()->startOfDay();
        $thisMonthEnd = $today->endOfMonth()->endOfDay();
        $lastMonth = $today->subMonthNoOverflow();
        $lastMonthStart = $lastMonth->startOfMonth()->startOfDay();
        $lastMonthEnd = $lastMonth->endOfMonth()->endOfDay();

        $revenueThisMonth = (int) Payment::query()
            ->where('status', PaymentStatus::Paid->value)
            ->whereBetween('paid_at', [$thisMonthStart, $thisMonthEnd])
            ->sum('total_amount');

        $revenueLastMonth = (int) Payment::query()
            ->where('status', PaymentStatus::Paid->value)
            ->whereBetween('paid_at', [$lastMonthStart, $lastMonthEnd])
            ->sum('total_amount');

        $mrrRaw = DB::table('subscription_periods as p')
            ->join('workspaces as w', 'w.id', '=', 'p.workspace_id')
            ->join('payments as pay', 'pay.id', '=', 'p.payment_id')
            ->where('w.status', WorkspaceStatus::Active->value)
            ->whereNull('w.deleted_at')
            ->where('p.starts_on', '<=', $todayStr)
            ->where('p.ends_on', '>=', $todayStr)
            ->where('pay.status', PaymentStatus::Paid->value)
            ->where('pay.is_complimentary', false)
            ->where('p.months', '>', 0)
            ->selectRaw('COALESCE(SUM(1.0 * pay.total_amount / p.months), 0) as mrr')
            ->value('mrr');

        $mrr = (int) round((float) $mrrRaw);

        $graceDateExpr = DB::getDriverName() === 'sqlite'
            ? "date(p.ends_on, '+{$graceDays} days')"
            : "DATE_ADD(p.ends_on, INTERVAL {$graceDays} DAY)";

        $churnRow = DB::table('subscription_periods as p')
            ->whereBetween('p.ends_on', [$lastMonthStart->toDateString(), $lastMonthEnd->toDateString()])
            ->selectRaw("COUNT(*) as due_count, COALESCE(SUM(CASE WHEN NOT EXISTS (
                SELECT 1 FROM subscription_periods n
                WHERE n.workspace_id = p.workspace_id
                  AND n.ends_on > p.ends_on
                  AND n.starts_on <= {$graceDateExpr}
            ) THEN 1 ELSE 0 END), 0) as churned_count")
            ->first();

        $dueCount = (int) ($churnRow->due_count ?? 0);
        $churnedCount = (int) ($churnRow->churned_count ?? 0);
        $churnRate = $dueCount > 0 ? round(($churnedCount / $dueCount) * 100, 1) : 0.0;

        return [
            'paidActive' => $paidActive,
            'expiringSoon' => $expiringSoon,
            'expiringSoonDays' => $expiringSoonDays,
            'expired' => $expired,
            'revenueThisMonth' => $revenueThisMonth,
            'revenueLastMonth' => $revenueLastMonth,
            'mrr' => $mrr,
            'churnRate' => $churnRate,
            'churnDueCount' => $dueCount,
            'churnedCount' => $churnedCount,
        ];
    }
}

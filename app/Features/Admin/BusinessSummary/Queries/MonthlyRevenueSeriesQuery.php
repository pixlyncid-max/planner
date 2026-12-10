<?php

namespace App\Features\Admin\BusinessSummary\Queries;

use App\Enums\PaymentStatus;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;

class MonthlyRevenueSeriesQuery
{
    private const MONTH_LABELS = [
        1 => 'Jan', 2 => 'Feb', 3 => 'Mar', 4 => 'Apr',
        5 => 'Mei', 6 => 'Jun', 7 => 'Jul', 8 => 'Agu',
        9 => 'Sep', 10 => 'Okt', 11 => 'Nov', 12 => 'Des',
    ];

    /**
     * @return list<array{month: string, label: string, revenue: int, activeCustomers: int}>
     */
    public function handle(?CarbonInterface $referenceDate = null): array
    {
        $timezone = (string) config('app.timezone', 'Asia/Jakarta');
        $today = $referenceDate
            ? CarbonImmutable::instance($referenceDate)->setTimezone($timezone)->startOfDay()
            : CarbonImmutable::now($timezone)->startOfDay();

        $startMonth = $today->startOfMonth()->subMonthsNoOverflow(11);

        $monthExpr = DB::getDriverName() === 'sqlite'
            ? "strftime('%Y-%m', paid_at)"
            : "DATE_FORMAT(paid_at, '%Y-%m')";

        $revenueByMonth = DB::table('payments')
            ->where('status', PaymentStatus::Paid->value)
            ->where('paid_at', '>=', $startMonth->toDateTimeString())
            ->selectRaw("{$monthExpr} as ym, COALESCE(SUM(total_amount), 0) as total")
            ->groupBy('ym')
            ->pluck('total', 'ym');

        $series = [];
        for ($i = 0; $i < 12; $i++) {
            $cursor = $startMonth->addMonthsNoOverflow($i);
            $ym = $cursor->format('Y-m');
            $monthEnd = $cursor->endOfMonth()->toDateString();

            $activeCustomers = (int) DB::table('subscription_periods as p')
                ->join('workspaces as w', 'w.id', '=', 'p.workspace_id')
                ->whereNull('w.deleted_at')
                ->where('p.starts_on', '<=', $monthEnd)
                ->where('p.ends_on', '>=', $cursor->startOfMonth()->toDateString())
                ->distinct()
                ->count('p.workspace_id');

            $series[] = [
                'month' => $ym,
                'label' => self::MONTH_LABELS[$cursor->month].' '.$cursor->format('y'),
                'revenue' => (int) ($revenueByMonth->get($ym) ?? 0),
                'activeCustomers' => $activeCustomers,
            ];
        }

        return $series;
    }
}

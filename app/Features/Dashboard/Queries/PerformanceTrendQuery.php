<?php

namespace App\Features\Dashboard\Queries;

use App\Models\Report;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;

class PerformanceTrendQuery
{
    /**
     * @return array{
     *     period: int,
     *     metric: string,
     *     hasData: bool,
     *     comparisonLabel: string|null,
     *     series: list<array{date: string, value: float}>
     * }
     */
    public function execute(
        int $days = 30,
        string $metric = 'reach',
        ?int $accountId = null,
        ?CarbonInterface $referenceDate = null,
    ): array {
        $days = in_array($days, [7, 30, 90], true) ? $days : 30;
        $metric = in_array($metric, ['reach', 'impressions', 'interactions', 'engagement_rate'], true)
            ? $metric
            : 'reach';

        $timezone = (string) config('app.timezone', 'Asia/Jakarta');
        $today = $referenceDate
            ? CarbonImmutable::instance($referenceDate)->setTimezone($timezone)->startOfDay()
            : CarbonImmutable::now($timezone)->startOfDay();

        $currentFrom = $today->subDays($days - 1)->toDateString();
        $currentTo = $today->toDateString();

        $prevTo = $today->subDays($days)->toDateString();
        $prevFrom = $today->subDays(($days * 2) - 1)->toDateString();

        $baseQuery = Report::query()
            ->whereHas('account', fn (Builder $q) => $q->active());

        if ($accountId !== null) {
            $baseQuery->where('account_id', $accountId);
        }

        $selectExpression = match ($metric) {
            'impressions' => 'COALESCE(SUM(impressions), 0)',
            'interactions' => 'COALESCE(SUM(COALESCE(likes, 0) + COALESCE(comments, 0) + COALESCE(shares, 0) + COALESCE(saves, 0)), 0)',
            'engagement_rate' => 'COALESCE(AVG(engagement_rate), 0)',
            default => 'COALESCE(SUM(reach), 0)',
        };

        $rows = (clone $baseQuery)
            ->where('posted_date', '>=', $currentFrom)
            ->selectRaw("posted_date, {$selectExpression} as metric_value")
            ->groupBy('posted_date')
            ->orderBy('posted_date')
            ->get();

        $currentTotal = $this->aggregatePeriod(clone $baseQuery, $currentFrom, $today->addYears(5)->toDateString(), $metric);
        $previousTotal = $this->aggregatePeriod(clone $baseQuery, $prevFrom, $prevTo, $metric);

        $comparisonLabel = null;
        if ($previousTotal > 0) {
            $diffPct = (int) round((($currentTotal - $previousTotal) / $previousTotal) * 100);
            $prefix = $diffPct > 0 ? '+' : '';
            $comparisonLabel = "{$prefix}{$diffPct}% dari {$days} hari lalu";
        }

        return [
            'period' => $days,
            'metric' => $metric,
            'hasData' => $rows->isNotEmpty(),
            'comparisonLabel' => $comparisonLabel,
            'series' => $rows->map(fn ($row) => [
                'date' => CarbonImmutable::parse((string) $row->posted_date)->format('d/m'),
                'value' => round((float) $row->metric_value, 2),
            ])->values()->all(),
        ];
    }

    private function aggregatePeriod(Builder $query, string $from, string $to, string $metric): float
    {
        $expr = match ($metric) {
            'impressions' => 'COALESCE(SUM(impressions), 0)',
            'interactions' => 'COALESCE(SUM(COALESCE(likes, 0) + COALESCE(comments, 0) + COALESCE(shares, 0) + COALESCE(saves, 0)), 0)',
            'engagement_rate' => 'COALESCE(AVG(engagement_rate), 0)',
            default => 'COALESCE(SUM(reach), 0)',
        };

        $row = $query
            ->whereBetween('posted_date', [$from, $to])
            ->selectRaw("{$expr} as total_val")
            ->first();

        return (float) ($row?->total_val ?? 0);
    }
}

<?php

namespace App\Features\Dashboard\Queries;

use App\Models\Report;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;

class TopWorstReportsQuery
{
    /**
     * @return array{
     *     metric: string,
     *     best: list<array<string, mixed>>,
     *     worst: list<array<string, mixed>>
     * }
     */
    public function execute(
        int $days = 30,
        string $metric = 'engagement_rate',
        ?int $accountId = null,
        ?CarbonInterface $referenceDate = null,
    ): array {
        $days = in_array($days, [7, 30, 90], true) ? $days : 30;
        $metric = in_array($metric, ['engagement_rate', 'reach', 'impressions'], true)
            ? $metric
            : 'engagement_rate';

        $timezone = (string) config('app.timezone', 'Asia/Jakarta');
        $today = $referenceDate
            ? CarbonImmutable::instance($referenceDate)->setTimezone($timezone)->startOfDay()
            : CarbonImmutable::now($timezone)->startOfDay();

        $from = $today->subDays($days - 1)->toDateString();
        $to = $today->toDateString();

        $baseQuery = Report::query()
            ->with('account')
            ->whereHas('account', fn (Builder $q) => $q->active())
            ->whereBetween('posted_date', [$from, $to])
            ->whereNotNull($metric);

        if ($accountId !== null) {
            $baseQuery->where('account_id', $accountId);
        }

        $best = (clone $baseQuery)
            ->orderByDesc($metric)
            ->orderByDesc('id')
            ->limit(5)
            ->get()
            ->map(fn (Report $report) => $this->mapRow($report, $metric))
            ->values()
            ->all();

        $worst = (clone $baseQuery)
            ->orderBy($metric)
            ->orderBy('id')
            ->limit(5)
            ->get()
            ->map(fn (Report $report) => $this->mapRow($report, $metric))
            ->values()
            ->all();

        return [
            'metric' => $metric,
            'best' => $best,
            'worst' => $worst,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function mapRow(Report $report, string $metric): array
    {
        $value = match ($metric) {
            'reach' => $report->reach !== null ? (float) $report->reach : null,
            'impressions' => $report->impressions !== null ? (float) $report->impressions : null,
            default => $report->engagement_rate !== null ? (float) $report->engagement_rate : null,
        };

        return [
            'id' => $report->id,
            'contentId' => $report->content_id,
            'title' => $report->title,
            'accountName' => $report->account->name,
            'platformLabel' => $report->account->platform->label(),
            'accountColor' => $report->account->color,
            'value' => $value,
        ];
    }
}

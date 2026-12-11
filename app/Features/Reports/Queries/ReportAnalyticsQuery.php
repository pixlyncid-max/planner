<?php

namespace App\Features\Reports\Queries;

use App\Enums\ContentStatus;
use App\Models\Account;
use App\Models\Content;
use App\Models\Pillar;
use App\Models\Report;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class ReportAnalyticsQuery
{
    /**
     * @return array{period: string, from: string, to: string}
     */
    public function resolveDateRange(mixed $rawPeriod, mixed $rawFrom, mixed $rawTo): array
    {
        $today = CarbonImmutable::now((string) config('app.timezone', 'Asia/Jakarta'));

        if ($rawPeriod === 'all') {
            return [
                'period' => 'all',
                'from' => '2000-01-01',
                'to' => '2099-12-31',
            ];
        }

        if ($rawPeriod === 'custom' && is_string($rawFrom) && is_string($rawTo)) {
            try {
                $from = CarbonImmutable::parse($rawFrom)->startOfDay();
                $to = CarbonImmutable::parse($rawTo)->startOfDay();
                if ($from->lte($to)) {
                    return [
                        'period' => 'custom',
                        'from' => $from->toDateString(),
                        'to' => $to->toDateString(),
                    ];
                }
            } catch (\Throwable) {
                // Fall back to 30 days
            }
        }

        $days = match ((string) $rawPeriod) {
            '7' => 7,
            '90' => 90,
            default => 30,
        };

        return [
            'period' => (string) $days,
            'from' => $today->subDays($days - 1)->toDateString(),
            'to' => $today->addYears(5)->toDateString(),
        ];
    }

    public function resolveActiveAccountId(mixed $rawAccountId): ?int
    {
        if (! is_numeric($rawAccountId)) {
            return null;
        }

        $candidateId = (int) $rawAccountId;

        return Account::query()->active()->whereKey($candidateId)->exists()
            ? $candidateId
            : null;
    }

    /**
     * @return array{
     *     reports: Collection<int, Report>,
     *     summary: array{totalReach: int, totalInteractions: int, avgEngagementRate: float|null, totalReports: int},
     *     trendData: list<array{date: string, reach: int, impressions: int, interactions: int}>,
     *     pillarData: list<array{name: string, avgEngagement: float, totalReach: int, count: int}>,
     *     accountComparison: list<array{name: string, avgEngagement: float, totalReach: int, count: int}>
     * }
     */
    public function execute(string $from, string $to, ?int $accountId): array
    {
        $baseQuery = Report::query()
            ->whereHas('account', fn (Builder $q) => $q->active())
            ->whereBetween('posted_date', [$from, $to]);

        if ($accountId !== null) {
            $baseQuery->where('account_id', $accountId);
        }

        $reports = (clone $baseQuery)
            ->with(['account', 'pillar'])
            ->orderByDesc('posted_date')
            ->orderByDesc('id')
            ->get();

        $summaryRow = (clone $baseQuery)
            ->selectRaw('
                COUNT(*) as total_reports,
                COALESCE(SUM(reach), 0) as total_reach,
                COALESCE(SUM(COALESCE(likes, 0) + COALESCE(comments, 0) + COALESCE(shares, 0) + COALESCE(saves, 0)), 0) as total_interactions,
                AVG(engagement_rate) as avg_engagement
            ')
            ->first();

        $trendRows = (clone $baseQuery)
            ->selectRaw('
                posted_date,
                COALESCE(SUM(reach), 0) as reach,
                COALESCE(SUM(impressions), 0) as impressions,
                COALESCE(SUM(COALESCE(likes, 0) + COALESCE(comments, 0) + COALESCE(shares, 0) + COALESCE(saves, 0)), 0) as interactions
            ')
            ->groupBy('posted_date')
            ->orderBy('posted_date')
            ->get();

        $pillarMap = Pillar::query()->pluck('name', 'id');

        $pillarRows = (clone $baseQuery)
            ->selectRaw('
                pillar_id,
                AVG(engagement_rate) as avg_engagement,
                COALESCE(SUM(reach), 0) as total_reach,
                COUNT(*) as total_count
            ')
            ->groupBy('pillar_id')
            ->get();

        $pillarData = $pillarRows->map(fn ($row) => [
            'name' => $row->pillar_id !== null
                ? ($pillarMap->get((int) $row->pillar_id) ?? 'Tanpa pilar')
                : 'Tanpa pilar',
            'avgEngagement' => round((float) ($row->avg_engagement ?? 0), 2),
            'totalReach' => (int) ($row->total_reach ?? 0),
            'count' => (int) ($row->total_count ?? 0),
        ])->values()->all();

        $accountComparison = [];
        if ($accountId === null) {
            $accounts = Account::query()->active()->get()->keyBy('id');
            $accountRows = (clone $baseQuery)
                ->selectRaw('
                    account_id,
                    AVG(engagement_rate) as avg_engagement,
                    COALESCE(SUM(reach), 0) as total_reach,
                    COUNT(*) as total_count
                ')
                ->groupBy('account_id')
                ->get();

            $accountComparison = $accountRows->map(function ($row) use ($accounts) {
                $acc = $accounts->get((int) $row->account_id);
                $label = $acc ? "{$acc->name} ({$acc->platform->label()})" : 'Akun';

                return [
                    'name' => $label,
                    'avgEngagement' => round((float) ($row->avg_engagement ?? 0), 2),
                    'totalReach' => (int) ($row->total_reach ?? 0),
                    'count' => (int) ($row->total_count ?? 0),
                ];
            })->values()->all();
        }

        return [
            'reports' => $reports,
            'summary' => [
                'totalReach' => (int) ($summaryRow?->total_reach ?? 0),
                'totalInteractions' => (int) ($summaryRow?->total_interactions ?? 0),
                'avgEngagementRate' => $summaryRow?->avg_engagement !== null
                    ? round((float) $summaryRow->avg_engagement, 2)
                    : null,
                'totalReports' => (int) ($summaryRow?->total_reports ?? 0),
            ],
            'trendData' => $trendRows->map(fn ($row) => [
                'date' => CarbonImmutable::parse((string) $row->posted_date)->format('d/m'),
                'reach' => (int) ($row->reach ?? 0),
                'impressions' => (int) ($row->impressions ?? 0),
                'interactions' => (int) ($row->interactions ?? 0),
            ])->values()->all(),
            'pillarData' => $pillarData,
            'accountComparison' => $accountComparison,
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function publishedContents(): array
    {
        return Content::query()
            ->where('status', ContentStatus::Published->value)
            ->with(['account', 'report'])
            ->orderByDesc('publish_date')
            ->orderByDesc('publish_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Content $content) => [
                'id' => $content->id,
                'title' => $content->title,
                'accountId' => $content->account_id,
                'pillarId' => $content->pillar_id,
                'postedDate' => $content->publish_date?->format('Y-m-d') ?? $content->publish_at?->format('Y-m-d'),
                'existingReportId' => $content->report?->id,
            ])
            ->values()
            ->all();
    }
}

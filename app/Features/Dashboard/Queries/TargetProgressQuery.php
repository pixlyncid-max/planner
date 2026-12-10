<?php

namespace App\Features\Dashboard\Queries;

use App\Enums\ContentStatus;
use App\Models\Account;
use App\Models\Content;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class TargetProgressQuery
{
    /**
     * @return array{
     *     mode: 'single'|'all',
     *     single: array{
     *         accountName: string,
     *         color: string,
     *         weeklyCount: int,
     *         weeklyTarget: int,
     *         monthlyCount: int,
     *         monthlyTarget: int
     *     }|null,
     *     rows: list<array{
     *         accountId: int,
     *         name: string,
     *         platformLabel: string,
     *         color: string,
     *         weeklyCount: int,
     *         weeklyTarget: int,
     *         monthlyCount: int,
     *         monthlyTarget: int
     *     }>
     * }
     */
    public function execute(?int $accountId = null, ?CarbonInterface $referenceDate = null): array
    {
        $timezone = (string) config('app.timezone', 'Asia/Jakarta');
        $now = $referenceDate
            ? CarbonImmutable::instance($referenceDate)->setTimezone($timezone)
            : CarbonImmutable::now($timezone);

        $weekStart = $now->startOfWeek(CarbonInterface::MONDAY)->startOfDay();
        $weekEnd = $now->endOfWeek(CarbonInterface::SUNDAY)->endOfDay();

        $monthStart = $now->startOfMonth()->startOfDay();
        $monthEnd = $now->endOfMonth()->endOfDay();

        $weeklyCounts = $this->countsInRange($weekStart, $weekEnd, $accountId);
        $monthlyCounts = $this->countsInRange($monthStart, $monthEnd, $accountId);

        if ($accountId !== null) {
            $account = Account::query()->active()->find($accountId);

            return [
                'mode' => 'single',
                'single' => $account ? [
                    'accountName' => "{$account->name} ({$account->platform->label()})",
                    'color' => $account->color,
                    'weeklyCount' => (int) $weeklyCounts->get($account->id, 0),
                    'weeklyTarget' => $account->weekly_target,
                    'monthlyCount' => (int) $monthlyCounts->get($account->id, 0),
                    'monthlyTarget' => $account->monthly_target,
                ] : null,
                'rows' => [],
            ];
        }

        $accounts = Account::query()
            ->active()
            ->where(function (Builder $q): void {
                $q->where('weekly_target', '>', 0)
                    ->orWhere('monthly_target', '>', 0);
            })
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $rows = $accounts->map(fn (Account $account) => [
            'accountId' => $account->id,
            'name' => $account->name,
            'platformLabel' => $account->platform->label(),
            'color' => $account->color,
            'weeklyCount' => (int) $weeklyCounts->get($account->id, 0),
            'weeklyTarget' => $account->weekly_target,
            'monthlyCount' => (int) $monthlyCounts->get($account->id, 0),
            'monthlyTarget' => $account->monthly_target,
        ])->values()->all();

        return [
            'mode' => 'all',
            'single' => null,
            'rows' => $rows,
        ];
    }

    /**
     * @return Collection<int, int>
     */
    private function countsInRange(
        CarbonImmutable $start,
        CarbonImmutable $end,
        ?int $accountId,
    ): Collection {
        return Content::query()
            ->whereHas('account', fn (Builder $q) => $q->active())
            ->forAccount($accountId)
            ->whereIn('status', [
                ContentStatus::Scheduled->value,
                ContentStatus::Published->value,
            ])
            ->whereBetween('publish_at', [$start, $end])
            ->selectRaw('account_id, COUNT(*) as total')
            ->groupBy('account_id')
            ->pluck('total', 'account_id')
            ->map(fn ($total) => (int) $total);
    }
}

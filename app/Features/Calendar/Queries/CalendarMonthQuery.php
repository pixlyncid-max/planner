<?php

namespace App\Features\Calendar\Queries;

use App\Enums\ContentStatus;
use App\Models\Account;
use App\Models\Content;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class CalendarMonthQuery
{
    /**
     * @param  list<ContentStatus>  $statuses
     * @return array{
     *     gridContents: Collection<int, Content>,
     *     unscheduledContents: Collection<int, Content>,
     *     monthSummary: array{total: int, byStatus: list<array{status: string, label: string, color: string, count: int}>}
     * }
     */
    public function execute(string $activeMonth, ?int $accountId, array $statuses): array
    {
        $monthStart = CarbonImmutable::createFromFormat('Y-m', $activeMonth)->startOfMonth();
        $monthEnd = $monthStart->endOfMonth()->endOfDay();

        $gridStart = $monthStart->startOfWeek(CarbonInterface::MONDAY)->startOfDay();
        $gridEnd = $monthStart->endOfMonth()->endOfWeek(CarbonInterface::SUNDAY)->endOfDay();

        $baseQuery = Content::query()
            ->whereHas('account', fn (Builder $q) => $q->active())
            ->forAccount($accountId);

        if ($statuses !== []) {
            $statusValues = array_map(fn (ContentStatus $s) => $s->value, $statuses);
            $baseQuery->whereIn('status', $statusValues);
        }

        $gridContents = (clone $baseQuery)
            ->with(['account', 'pillar', 'checklistItems'])
            ->withCount([
                'checklistItems as checklist_total',
                'checklistItems as checklist_done' => fn (Builder $q) => $q->where('is_done', true),
            ])
            ->whereBetween('publish_at', [$gridStart, $gridEnd])
            ->orderBy('publish_at', 'asc')
            ->orderBy('id', 'asc')
            ->get();

        $unscheduledContents = (clone $baseQuery)
            ->with(['account', 'pillar', 'checklistItems'])
            ->withCount([
                'checklistItems as checklist_total',
                'checklistItems as checklist_done' => fn (Builder $q) => $q->where('is_done', true),
            ])
            ->whereNull('publish_at')
            ->orderBy('id', 'asc')
            ->get();

        $statusCounts = (clone $baseQuery)
            ->whereBetween('publish_at', [$monthStart->startOfDay(), $monthEnd])
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $byStatus = [];
        $total = 0;

        foreach (ContentStatus::cases() as $status) {
            $count = (int) ($statusCounts[$status->value] ?? 0);
            $total += $count;
            $byStatus[] = [
                'status' => $status->value,
                'label' => $status->label(),
                'color' => $status->color(),
                'count' => $count,
            ];
        }

        return [
            'gridContents' => $gridContents,
            'unscheduledContents' => $unscheduledContents,
            'monthSummary' => [
                'total' => $total,
                'byStatus' => $byStatus,
            ],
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
     * @return list<ContentStatus>
     */
    public function resolveStatuses(mixed $rawStatus): array
    {
        $items = is_array($rawStatus)
            ? $rawStatus
            : explode(',', (string) $rawStatus);

        $resolved = [];
        foreach ($items as $item) {
            $enum = ContentStatus::tryFrom(trim((string) $item));
            if ($enum !== null && ! in_array($enum, $resolved, true)) {
                $resolved[] = $enum;
            }
        }

        return $resolved;
    }
}

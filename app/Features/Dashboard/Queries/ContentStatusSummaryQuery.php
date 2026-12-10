<?php

namespace App\Features\Dashboard\Queries;

use App\Enums\ContentStatus;
use App\Models\Content;
use Illuminate\Database\Eloquent\Builder;

class ContentStatusSummaryQuery
{
    /**
     * @return array{
     *     total: int,
     *     items: list<array{status: string, label: string, color: string, count: int, percentage: int}>
     * }
     */
    public function execute(?int $accountId = null): array
    {
        $counts = Content::query()
            ->whereHas('account', fn (Builder $q) => $q->active())
            ->forAccount($accountId)
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $total = 0;
        foreach (ContentStatus::cases() as $status) {
            $total += (int) ($counts[$status->value] ?? 0);
        }

        $items = [];
        foreach (ContentStatus::cases() as $status) {
            $count = (int) ($counts[$status->value] ?? 0);
            $items[] = [
                'status' => $status->value,
                'label' => $status->label(),
                'color' => $status->color(),
                'count' => $count,
                'percentage' => $total > 0 ? (int) round(($count / $total) * 100) : 0,
            ];
        }

        return [
            'total' => $total,
            'items' => $items,
        ];
    }
}

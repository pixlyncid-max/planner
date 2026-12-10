<?php

namespace App\Services;

use App\Enums\ContentStatus;
use App\Models\Content;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class WeeklyTargetProgress
{
    /**
     * Count scheduled or published contents per active account in the Monday-to-Sunday week.
     *
     * @return Collection<int, int>
     */
    public function countsByAccount(?int $workspaceId, ?CarbonInterface $referenceDate = null): Collection
    {
        if ($workspaceId === null) {
            return collect();
        }

        $timezone = (string) config('app.timezone', 'Asia/Jakarta');

        $now = $referenceDate
            ? CarbonImmutable::instance($referenceDate)->setTimezone($timezone)
            : CarbonImmutable::now($timezone);

        $weekStart = $now->startOfWeek(CarbonInterface::MONDAY)->startOfDay();
        $weekEnd = $now->endOfWeek(CarbonInterface::SUNDAY)->endOfDay();

        return Content::query()
            ->forWorkspace($workspaceId)
            ->whereHas('account', fn (Builder $q) => $q->active())
            ->whereIn('status', [
                ContentStatus::Scheduled->value,
                ContentStatus::Published->value,
            ])
            ->whereBetween('publish_at', [$weekStart, $weekEnd])
            ->selectRaw('account_id, COUNT(*) as total')
            ->groupBy('account_id')
            ->pluck('total', 'account_id')
            ->map(fn ($total) => (int) $total);
    }
}

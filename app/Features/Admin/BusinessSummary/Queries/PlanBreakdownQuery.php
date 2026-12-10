<?php

namespace App\Features\Admin\BusinessSummary\Queries;

use App\Enums\BillingCycle;
use App\Enums\WorkspaceStatus;
use App\Models\Plan;
use Illuminate\Support\Facades\DB;

class PlanBreakdownQuery
{
    /**
     * @return list<array{planName: string, billingCycle: string, billingCycleLabel: string, count: int}>
     */
    public function handle(): array
    {
        $plans = Plan::query()->pluck('name', 'id');

        return DB::table('workspaces')
            ->where('status', WorkspaceStatus::Active->value)
            ->whereNull('deleted_at')
            ->selectRaw('plan_id, billing_cycle, COUNT(*) as total')
            ->groupBy('plan_id', 'billing_cycle')
            ->orderBy('plan_id')
            ->get()
            ->map(function ($row) use ($plans): array {
                $cycle = BillingCycle::tryFrom((string) $row->billing_cycle);

                return [
                    'planName' => (string) ($plans->get($row->plan_id) ?? 'Lainnya'),
                    'billingCycle' => (string) $row->billing_cycle,
                    'billingCycleLabel' => $cycle?->label() ?? (string) $row->billing_cycle,
                    'count' => (int) $row->total,
                ];
            })
            ->all();
    }
}

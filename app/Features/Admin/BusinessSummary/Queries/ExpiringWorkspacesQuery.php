<?php

namespace App\Features\Admin\BusinessSummary\Queries;

use App\Enums\WorkspaceStatus;
use App\Models\AppSetting;
use App\Models\Workspace;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;

class ExpiringWorkspacesQuery
{
    /**
     * @return list<array<string, mixed>>
     */
    public function handle(?CarbonInterface $referenceDate = null): array
    {
        $timezone = (string) config('app.timezone', 'Asia/Jakarta');
        $today = $referenceDate
            ? CarbonImmutable::instance($referenceDate)->setTimezone($timezone)->startOfDay()
            : CarbonImmutable::now($timezone)->startOfDay();

        $days = max(1, (int) (AppSetting::getValue('expiring_soon_days', '30') ?? '30'));
        $endDate = $today->addDays($days)->toDateString();

        return Workspace::query()
            ->where('status', WorkspaceStatus::Active->value)
            ->whereBetween('expires_on', [$today->toDateString(), $endDate])
            ->with(['plan', 'owner'])
            ->orderBy('expires_on')
            ->get()
            ->map(function (Workspace $w) use ($today, $timezone): array {
                $expires = CarbonImmutable::instance($w->expires_on)->setTimezone($timezone)->startOfDay();

                return [
                    'workspaceId' => $w->id,
                    'userId' => $w->owner?->id,
                    'name' => $w->name,
                    'email' => $w->owner?->email ?? '-',
                    'planId' => $w->plan_id,
                    'planCode' => $w->plan?->code?->value ?? 'starter',
                    'planName' => $w->plan?->name ?? 'Starter',
                    'billingCycle' => $w->billing_cycle?->value ?? 'monthly',
                    'billingCycleLabel' => $w->billing_cycle?->label() ?? 'Bulanan',
                    'extraMemberPacks' => $w->extra_member_packs,
                    'expiresOn' => $expires->format('Y-m-d'),
                    'daysRemaining' => (int) $today->diffInDays($expires, false),
                ];
            })
            ->all();
    }
}

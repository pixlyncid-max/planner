<?php

namespace App\Features\Admin\Plans\Actions;

use App\Enums\BillingCycle;
use App\Models\Plan;
use App\Models\PlanPrice;
use App\Models\User;
use App\Support\ActivityLogger;
use Illuminate\Support\Facades\DB;

class UpdatePlanAndPrices
{
    public function __construct(private readonly ActivityLogger $activityLogger) {}

    /**
     * @param  array{
     *     name: string,
     *     description?: string|null,
     *     max_accounts: int,
     *     max_contents: int,
     *     included_members: int,
     *     can_add_members: bool,
     *     member_pack_size: int,
     *     is_active: bool,
     *     prices: list<array{
     *         billing_cycle: string,
     *         price: int,
     *         member_pack_price: int,
     *         is_active: bool
     *     }>
     * }  $data
     */
    public function handle(Plan $plan, User $admin, array $data): Plan
    {
        return DB::transaction(function () use ($plan, $admin, $data): Plan {
            $plan->update([
                'name' => $data['name'],
                'description' => isset($data['description']) && trim((string) $data['description']) !== ''
                    ? trim((string) $data['description'])
                    : null,
                'max_accounts' => (int) $data['max_accounts'],
                'max_contents' => (int) $data['max_contents'],
                'included_members' => (int) $data['included_members'],
                'can_add_members' => (bool) $data['can_add_members'],
                'member_pack_size' => (int) $data['member_pack_size'],
                'is_active' => (bool) $data['is_active'],
            ]);

            foreach ($data['prices'] as $priceItem) {
                $cycle = BillingCycle::from($priceItem['billing_cycle']);

                PlanPrice::query()->updateOrCreate(
                    [
                        'plan_id' => $plan->id,
                        'billing_cycle' => $cycle->value,
                    ],
                    [
                        'price' => (int) $priceItem['price'],
                        'member_pack_price' => (int) $priceItem['member_pack_price'],
                        'is_active' => (bool) $priceItem['is_active'],
                    ],
                );
            }

            $this->activityLogger->log(
                workspaceId: null,
                actor: $admin,
                event: 'plan.updated',
                description: "Paket dan harga {$plan->name} diperbarui",
                subjectType: 'plan',
                subjectId: $plan->id,
            );

            return $plan->fresh('prices') ?? $plan;
        });
    }
}

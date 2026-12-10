<?php

namespace App\Features\Admin\Plans\Resources;

use App\Models\Plan;
use App\Models\PlanPrice;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Plan
 */
class AdminPlanResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code->value,
            'name' => $this->name,
            'description' => $this->description,
            'maxAccounts' => $this->max_accounts,
            'maxContents' => $this->max_contents,
            'includedMembers' => $this->included_members,
            'canAddMembers' => $this->can_add_members,
            'memberPackSize' => $this->member_pack_size,
            'isActive' => $this->is_active,
            'workspacesCount' => (int) ($this->workspaces_count ?? 0),
            'prices' => $this->prices
                ->sortBy(fn (PlanPrice $p) => $p->billing_cycle->value)
                ->values()
                ->map(fn (PlanPrice $p) => [
                    'id' => $p->id,
                    'billingCycle' => $p->billing_cycle->value,
                    'billingCycleLabel' => $p->billing_cycle->label(),
                    'price' => $p->price,
                    'memberPackPrice' => $p->member_pack_price,
                    'isActive' => $p->is_active,
                ])
                ->all(),
        ];
    }
}

<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin User
 */
class AdminUserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'subscriptionPlan' => $this->subscription_plan?->value ?? 'monthly',
            'subscriptionPlanLabel' => $this->subscription_plan?->label() ?? 'Bulanan',
            'subscriptionEndsAt' => $this->subscription_ends_at?->format('Y-m-d'),
            'isActive' => (bool) $this->is_active,
            'hasActiveSubscription' => $this->hasActiveSubscription(),
            'accountsCount' => (int) ($this->accounts_count ?? 0),
            'contentsCount' => (int) ($this->contents_count ?? 0),
        ];
    }
}

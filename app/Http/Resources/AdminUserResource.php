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
        $workspace = $this->workspace;

        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'subscriptionPlan' => $workspace?->billing_cycle?->value ?? 'monthly',
            'subscriptionPlanLabel' => $workspace?->billing_cycle?->label() ?? 'Bulanan',
            'subscriptionEndsAt' => $workspace?->expires_on?->format('Y-m-d'),
            'isActive' => (bool) $this->is_active,
            'hasActiveSubscription' => $this->hasActiveSubscription(),
            'accountsCount' => (int) ($workspace?->accounts_count ?? 0),
            'contentsCount' => (int) ($workspace?->contents_count ?? 0),
        ];
    }
}

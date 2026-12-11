<?php

namespace App\Http\Resources;

use App\Models\User;
use App\Support\SubscriptionState;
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
        $state = $workspace ? app(SubscriptionState::class)->evaluate($workspace) : null;

        return [
            'id' => $this->id,
            'workspaceId' => $workspace?->id,
            'name' => $this->name,
            'username' => $this->username,
            'email' => $this->email,
            'planId' => $workspace?->plan_id,
            'planCode' => $workspace?->plan?->code?->value ?? 'starter',
            'planName' => $workspace?->plan?->name ?? 'Starter',
            'canAddMembers' => (bool) ($workspace?->plan?->can_add_members ?? false),
            'extraMemberPacks' => (int) ($workspace?->extra_member_packs ?? 0),
            'subscriptionPlan' => $workspace?->billing_cycle?->value ?? 'monthly',
            'subscriptionPlanLabel' => $workspace?->billing_cycle?->label() ?? 'Bulanan',
            'subscriptionEndsAt' => $state['endsOn']?->format('Y-m-d') ?? $workspace?->expires_on?->format('Y-m-d'),
            'status' => $state['status'] ?? ($this->is_active ? 'expired' : 'suspended'),
            'statusLabel' => $state['label'] ?? ($this->is_active ? 'Habis' : 'Nonaktif'),
            'daysRemaining' => $state['daysRemaining'] ?? null,
            'notes' => $workspace?->notes ?? '',
            'isActive' => (bool) $this->is_active,
            'hasActiveSubscription' => $state ? $state['canWrite'] : false,
            'accountsCount' => (int) ($workspace?->accounts_count ?? 0),
            'contentsCount' => (int) ($workspace?->contents_count ?? 0),
            'membersCount' => max(0, (int) ($workspace?->users_count ?? 1) - 1),
        ];
    }
}

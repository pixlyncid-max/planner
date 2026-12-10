<?php

namespace App\Features\Admin\Customers\Actions;

use App\Enums\BillingCycle;
use App\Enums\WorkspaceStatus;
use App\Models\Plan;
use App\Models\User;
use App\Support\ActivityLogger;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

class UpdateCustomer
{
    public function __construct(private readonly ActivityLogger $activityLogger) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public function handle(User $customer, User $admin, array $data): User
    {
        return DB::transaction(function () use ($customer, $admin, $data): User {
            $isActive = (bool) ($data['is_active'] ?? $customer->is_active);
            $payload = [
                'name' => $data['name'],
                'email' => $data['email'],
                'is_active' => $isActive,
            ];

            if (! empty($data['password'])) {
                $payload['password'] = $data['password'];
            }

            $customer->update($payload);

            if ($customer->workspace) {
                $planId = isset($data['plan_id']) ? (int) $data['plan_id'] : $customer->workspace->plan_id;
                $plan = Plan::query()->find($planId);
                $cycleValue = $data['billing_cycle'] ?? $data['subscription_plan'] ?? $customer->workspace->billing_cycle?->value;
                $billingCycle = $cycleValue ? BillingCycle::from((string) $cycleValue) : $customer->workspace->billing_cycle;
                $expiresOnRaw = $data['expires_on'] ?? $data['subscription_ends_at'] ?? null;

                $wsPayload = [
                    'name' => $data['name'],
                    'plan_id' => $planId,
                    'billing_cycle' => $billingCycle,
                    'status' => $isActive ? WorkspaceStatus::Active : WorkspaceStatus::Suspended,
                ];

                if ($plan && ! $plan->can_add_members) {
                    $wsPayload['extra_member_packs'] = 0;
                } elseif (array_key_exists('extra_member_packs', $data)) {
                    $wsPayload['extra_member_packs'] = max(0, (int) $data['extra_member_packs']);
                }

                if ($expiresOnRaw) {
                    $wsPayload['expires_on'] = CarbonImmutable::parse((string) $expiresOnRaw)->toDateString();
                }

                if (array_key_exists('notes', $data)) {
                    $notes = trim((string) $data['notes']);
                    $wsPayload['notes'] = $notes !== '' ? $notes : null;
                }

                $customer->workspace->update($wsPayload);
            }

            $this->activityLogger->log(
                workspaceId: $customer->workspace_id,
                actor: $admin,
                event: 'customer.updated',
                description: "Data pelanggan {$customer->name} diperbarui",
                subjectType: 'user',
                subjectId: $customer->id,
            );

            return $customer->fresh('workspace') ?? $customer;
        });
    }
}

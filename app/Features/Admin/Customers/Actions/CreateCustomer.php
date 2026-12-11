<?php

namespace App\Features\Admin\Customers\Actions;

use App\Actions\Users\ProvisionUserDefaults;
use App\Enums\BillingCycle;
use App\Enums\EffectsPreference;
use App\Enums\PlanCode;
use App\Enums\Role;
use App\Enums\WorkspaceStatus;
use App\Features\Admin\Payments\Actions\RecordPayment;
use App\Features\Workspaces\Actions\CreateWorkspace;
use App\Models\Plan;
use App\Models\SubscriptionPeriod;
use App\Models\User;
use App\Models\Workspace;
use App\Support\ActivityLogger;
use App\Support\UsernameGenerator;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

class CreateCustomer
{
    public function __construct(
        private readonly CreateWorkspace $createWorkspace,
        private readonly ProvisionUserDefaults $provision,
        private readonly RecordPayment $recordPayment,
        private readonly ActivityLogger $activityLogger,
        private readonly UsernameGenerator $usernameGenerator,
    ) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public function handle(User $admin, array $data): User
    {
        return DB::transaction(function () use ($admin, $data): User {
            $plan = isset($data['plan_id'])
                ? Plan::query()->findOrFail($data['plan_id'])
                : (Plan::query()->where('code', PlanCode::Starter->value)->first()
                    ?? Plan::query()->first()
                    ?? Plan::factory()->starter()->create());

            $cycleValue = $data['billing_cycle'] ?? $data['subscription_plan'] ?? BillingCycle::Monthly->value;
            $billingCycle = BillingCycle::from((string) $cycleValue);

            $startsOn = isset($data['starts_on']) && $data['starts_on'] !== ''
                ? CarbonImmutable::parse((string) $data['starts_on'])->toDateString()
                : now()->toDateString();

            $expiresOnRaw = $data['expires_on'] ?? $data['subscription_ends_at'] ?? null;
            $expiresOn = $expiresOnRaw
                ? CarbonImmutable::parse((string) $expiresOnRaw)->toDateString()
                : CarbonImmutable::parse($startsOn)->addMonths($billingCycle->durationMonths())->toDateString();

            $isActive = (bool) ($data['is_active'] ?? true);
            $extraMemberPacks = $plan->can_add_members ? max(0, (int) ($data['extra_member_packs'] ?? 0)) : 0;
            $recordInitialPayment = (bool) ($data['record_payment'] ?? false);

            $workspace = $this->createWorkspace->handle([
                'name' => $data['name'],
                'plan_id' => $plan->id,
                'billing_cycle' => $billingCycle,
                'extra_member_packs' => $extraMemberPacks,
                'status' => $isActive ? WorkspaceStatus::Active : WorkspaceStatus::Suspended,
                'expires_on' => $recordInitialPayment ? null : $expiresOn,
                'notes' => isset($data['notes']) && trim((string) $data['notes']) !== '' ? trim((string) $data['notes']) : null,
                'created_by' => $admin->id,
            ]);

            $username = isset($data['username']) && trim((string) $data['username']) !== ''
                ? strtolower(trim((string) $data['username']))
                : $this->usernameGenerator->fromEmail((string) $data['email']);

            $user = User::create([
                'workspace_id' => $workspace->id,
                'name' => $data['name'],
                'username' => $username,
                'email' => $data['email'],
                'password' => $data['password'],
                'role' => Role::Owner,
                'is_active' => $isActive,
                'must_change_password' => false,
                'effects_preference' => EffectsPreference::Full,
                'email_verified_at' => now(),
            ]);

            $this->provision->handle($user);

            if ($recordInitialPayment) {
                $this->recordPayment->handle($workspace, $admin, [
                    'plan_id' => $plan->id,
                    'billing_cycle' => $billingCycle,
                    'quantity' => 1,
                    'extra_member_packs' => $extraMemberPacks,
                    'method' => $data['payment_method'] ?? 'transfer',
                    'paid_at' => $data['paid_at'] ?? $startsOn,
                    'note' => $data['payment_note'] ?? 'Pembayaran awal pelanggan baru',
                ]);
            } else {
                SubscriptionPeriod::create([
                    'workspace_id' => $workspace->id,
                    'plan_id' => $plan->id,
                    'billing_cycle' => $billingCycle,
                    'months' => $billingCycle->durationMonths(),
                    'starts_on' => $startsOn,
                    'ends_on' => $expiresOn,
                    'created_by' => $admin->id,
                    'created_at' => now(),
                ]);
            }

            $this->activityLogger->log(
                workspaceId: $workspace->id,
                actor: $admin,
                event: 'customer.created',
                description: "Pelanggan {$user->name} ({$plan->name}) ditambahkan",
                subjectType: 'workspace',
                subjectId: $workspace->id,
            );

            return $user->fresh('workspace') ?? $user;
        });
    }
}

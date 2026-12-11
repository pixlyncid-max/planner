<?php

namespace App\Features\Auth\Actions;

use App\Enums\CouponType;
use App\Enums\EffectsPreference;
use App\Enums\RegistrationTokenStatus;
use App\Enums\Role;
use App\Enums\ThemePreference;
use App\Enums\WorkspaceStatus;
use App\Features\Workspaces\Actions\CreateWorkspace;
use App\Models\AppSetting;
use App\Models\CouponRedemption;
use App\Models\Payment;
use App\Models\RegistrationToken;
use App\Models\SubscriptionPeriod;
use App\Models\User;
use App\Support\ActivityLogger;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RedeemRegistrationToken
{
    public function __construct(
        private readonly CreateWorkspace $createWorkspace,
        private readonly ActivityLogger $activityLogger,
    ) {}

    /**
     * @param  array{name: string, brand_name?: string|null, username: string, email: string, password: string}  $data
     *
     * @throws ValidationException
     */
    public function handle(int $tokenId, array $data): User
    {
        if (AppSetting::getValue('registration_enabled', '1') !== '1') {
            throw ValidationException::withMessages([
                'code' => 'Pendaftaran sedang ditutup. Hubungi admin.',
            ]);
        }

        return DB::transaction(function () use ($tokenId, $data): User {
            $token = RegistrationToken::query()
                ->whereKey($tokenId)
                ->lockForUpdate()
                ->first();

            $isValid = $token !== null
                && $token->status === RegistrationTokenStatus::Available
                && ($token->valid_until === null || $token->valid_until->gte(now()->startOfDay()));

            if (! $isValid) {
                throw ValidationException::withMessages([
                    'code' => CheckRedeemCode::UNIFORM_ERROR,
                ]);
            }

            $startsOn = CarbonImmutable::now()->toDateString();
            $endsOn = CarbonImmutable::now()->addMonths($token->months)->toDateString();
            $workspaceName = isset($data['brand_name']) && trim((string) $data['brand_name']) !== ''
                ? trim((string) $data['brand_name'])
                : trim($data['name']);

            $workspace = $this->createWorkspace->handle([
                'name' => $workspaceName,
                'plan_id' => $token->plan_id,
                'billing_cycle' => $token->billing_cycle,
                'extra_member_packs' => $token->extra_member_packs,
                'status' => WorkspaceStatus::Active,
                'expires_on' => $endsOn,
            ]);

            $user = User::create([
                'workspace_id' => $workspace->id,
                'name' => trim($data['name']),
                'username' => mb_strtolower(trim($data['username'])),
                'email' => mb_strtolower(trim($data['email'])),
                'password' => $data['password'],
                'role' => Role::Owner,
                'is_active' => true,
                'must_change_password' => false,
                'theme_preference' => ThemePreference::System,
                'effects_preference' => EffectsPreference::Full,
                'email_verified_at' => now(),
            ]);

            $payment = Payment::query()
                ->with('coupon')
                ->where('registration_token_id', $token->id)
                ->first();

            $freeDays = 0;
            if ($payment !== null && $payment->coupon !== null && $payment->coupon->type === CouponType::FreeDays) {
                $freeDays = max(0, (int) $payment->coupon->value);
                $endsOn = CarbonImmutable::parse($endsOn)->addDays($freeDays)->toDateString();
                $workspace->update(['expires_on' => $endsOn]);
            }

            if ($payment !== null) {
                $payment->update(['workspace_id' => $workspace->id]);

                if ($payment->coupon_id !== null) {
                    CouponRedemption::create([
                        'coupon_id' => $payment->coupon_id,
                        'workspace_id' => $workspace->id,
                        'payment_id' => $payment->id,
                        'discount_amount' => $payment->discount_amount,
                        'free_days' => $freeDays,
                        'redeemed_at' => now(),
                    ]);
                }
            }

            SubscriptionPeriod::create([
                'workspace_id' => $workspace->id,
                'plan_id' => $token->plan_id,
                'billing_cycle' => $token->billing_cycle,
                'months' => $token->months,
                'starts_on' => $startsOn,
                'ends_on' => $endsOn,
                'payment_id' => $payment?->id,
                'created_by' => $user->id,
                'created_at' => now(),
            ]);

            $token->update([
                'status' => RegistrationTokenStatus::Redeemed,
                'redeemed_at' => now(),
                'redeemed_by' => $user->id,
                'workspace_id' => $workspace->id,
            ]);

            $this->activityLogger->log(
                workspaceId: $workspace->id,
                actor: $user,
                event: 'token.redeemed',
                description: "Token {$token->code} ditebus oleh {$user->email}",
                subjectType: 'registration_token',
                subjectId: $token->id,
            );

            return $user;
        });
    }
}

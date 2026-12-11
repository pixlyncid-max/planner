<?php

namespace App\Features\Admin\Tokens\Actions;

use App\Enums\BillingCycle;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\RegistrationTokenStatus;
use App\Features\Admin\Coupons\Actions\ApplyCoupon;
use App\Models\Payment;
use App\Models\Plan;
use App\Models\PlanPrice;
use App\Models\RegistrationToken;
use App\Models\User;
use App\Support\ActivityLogger;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class GenerateTokens
{
    private const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

    public function __construct(
        private readonly ActivityLogger $activityLogger,
        private readonly ApplyCoupon $applyCoupon,
    ) {}

    /**
     * @param  array{plan_id: int, billing_cycle: string, quantity: int, extra_member_packs?: int, token_count: int, label?: string|null, valid_until?: string|null, record_payment?: bool, coupon_code?: string|null, payment_method?: string|null, paid_at?: string|null}  $data
     * @return array{batch_ref: string, tokens: Collection<int, RegistrationToken>}
     */
    public function handle(User $admin, array $data): array
    {
        $plan = Plan::query()->findOrFail($data['plan_id']);
        $billingCycle = BillingCycle::from((string) $data['billing_cycle']);
        $quantity = max(1, (int) $data['quantity']);
        $months = $quantity * $billingCycle->durationMonths();
        $extraMemberPacks = $plan->can_add_members ? max(0, (int) ($data['extra_member_packs'] ?? 0)) : 0;
        $tokenCount = min(100, max(1, (int) $data['token_count']));
        $label = isset($data['label']) && trim((string) $data['label']) !== '' ? trim((string) $data['label']) : null;
        $validUntil = isset($data['valid_until']) && $data['valid_until'] !== '' ? (string) $data['valid_until'] : null;
        $batchRef = 'B-'.now()->format('YmdHis').'-'.Str::upper(Str::random(4));
        $recordPayment = (bool) ($data['record_payment'] ?? false);
        $paymentMethod = $recordPayment ? PaymentMethod::from((string) $data['payment_method']) : null;
        $paidAt = $recordPayment && isset($data['paid_at']) && $data['paid_at'] !== ''
            ? CarbonImmutable::parse((string) $data['paid_at'])
            : now();

        $planPrice = $recordPayment
            ? PlanPrice::query()
                ->where('plan_id', $plan->id)
                ->where('billing_cycle', $billingCycle->value)
                ->first()
            : null;
        $baseAmount = ($planPrice?->price ?? 0) * $quantity;
        $memberAmount = ($planPrice?->member_pack_price ?? 0) * $quantity * $extraMemberPacks;
        $subtotal = $baseAmount + $memberAmount;
        $couponId = null;
        $discountAmount = 0;

        $couponCode = isset($data['coupon_code']) ? trim((string) $data['coupon_code']) : '';
        if ($recordPayment && $couponCode !== '') {
            $applied = $this->applyCoupon->handle($couponCode, null, $plan, $billingCycle, $subtotal);
            $couponId = $applied['coupon']->id;
            $discountAmount = $applied['discount_amount'];
        }

        $totalAmount = max(0, $subtotal - $discountAmount);

        $tokens = DB::transaction(function () use (
            $admin,
            $plan,
            $billingCycle,
            $quantity,
            $months,
            $extraMemberPacks,
            $tokenCount,
            $label,
            $validUntil,
            $batchRef,
            $recordPayment,
            $paymentMethod,
            $paidAt,
            $baseAmount,
            $memberAmount,
            $couponId,
            $discountAmount,
            $totalAmount,
        ): Collection {
            $created = collect();

            for ($i = 0; $i < $tokenCount; $i++) {
                $code = $this->generateUniqueCode();

                $token = RegistrationToken::create([
                    'code' => $code,
                    'plan_id' => $plan->id,
                    'billing_cycle' => $billingCycle,
                    'quantity' => $quantity,
                    'months' => $months,
                    'extra_member_packs' => $extraMemberPacks,
                    'label' => $label,
                    'batch_ref' => $batchRef,
                    'valid_until' => $validUntil,
                    'status' => RegistrationTokenStatus::Available,
                    'created_by' => $admin->id,
                ]);

                if ($recordPayment && $paymentMethod !== null) {
                    Payment::create([
                        'workspace_id' => null,
                        'plan_id' => $plan->id,
                        'billing_cycle' => $billingCycle,
                        'quantity' => $quantity,
                        'months' => $months,
                        'base_amount' => $baseAmount,
                        'member_packs' => $extraMemberPacks,
                        'member_amount' => $memberAmount,
                        'discount_amount' => $discountAmount,
                        'coupon_id' => $couponId,
                        'registration_token_id' => $token->id,
                        'total_amount' => $totalAmount,
                        'is_complimentary' => false,
                        'method' => $paymentMethod,
                        'paid_at' => $paidAt,
                        'status' => PaymentStatus::Paid,
                        'note' => $label ? "Token {$token->code} ({$label})" : "Token {$token->code}",
                        'recorded_by' => $admin->id,
                    ]);
                }

                $created->push($token);
            }

            $this->activityLogger->log(
                workspaceId: null,
                actor: $admin,
                event: 'token.generated',
                description: "Admin membuat {$tokenCount} token pendaftaran ({$plan->name} {$billingCycle->label()})",
                properties: [
                    'batch_ref' => $batchRef,
                    'count' => $tokenCount,
                    'plan_code' => $plan->code->value,
                ],
            );

            return $created;
        });

        return [
            'batch_ref' => $batchRef,
            'tokens' => $tokens,
        ];
    }

    private function generateUniqueCode(): string
    {
        $alphabet = self::ALPHABET;
        $max = strlen($alphabet) - 1;

        do {
            $segments = [];
            for ($s = 0; $s < 3; $s++) {
                $chunk = '';
                for ($i = 0; $i < 4; $i++) {
                    $chunk .= $alphabet[random_int(0, $max)];
                }
                $segments[] = $chunk;
            }
            $code = 'CP-'.implode('-', $segments);
        } while (RegistrationToken::query()->where('code', $code)->exists());

        return $code;
    }
}

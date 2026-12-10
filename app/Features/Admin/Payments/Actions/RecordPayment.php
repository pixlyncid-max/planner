<?php

namespace App\Features\Admin\Payments\Actions;

use App\Enums\BillingCycle;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\WorkspaceStatus;
use App\Features\Admin\Coupons\Actions\ApplyCoupon;
use App\Models\CouponRedemption;
use App\Models\Payment;
use App\Models\Plan;
use App\Models\PlanPrice;
use App\Models\SubscriptionPeriod;
use App\Models\User;
use App\Models\Workspace;
use App\Support\ActivityLogger;
use Carbon\CarbonImmutable;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RecordPayment
{
    public function __construct(
        private readonly ActivityLogger $activityLogger,
        private readonly ApplyCoupon $applyCoupon,
    ) {}

    /**
     * @param  array{
     *     plan_id: int,
     *     billing_cycle: BillingCycle|string,
     *     quantity?: int,
     *     extra_member_packs?: int,
     *     method?: PaymentMethod|string,
     *     paid_at?: string|null,
     *     note?: string|null,
     *     is_complimentary?: bool,
     *     proof?: UploadedFile|null
     * }  $data
     */
    public function handle(Workspace $workspace, User $admin, array $data): Payment
    {
        $plan = Plan::query()->findOrFail($data['plan_id']);
        $cycle = $data['billing_cycle'] instanceof BillingCycle
            ? $data['billing_cycle']
            : BillingCycle::from((string) $data['billing_cycle']);

        $quantity = max(1, (int) ($data['quantity'] ?? 1));
        $extraMemberPacks = $plan->can_add_members
            ? max(0, (int) ($data['extra_member_packs'] ?? 0))
            : 0;

        $isComplimentary = (bool) ($data['is_complimentary'] ?? false);
        $note = isset($data['note']) ? trim((string) $data['note']) : null;

        if ($isComplimentary && ($note === null || $note === '')) {
            throw ValidationException::withMessages([
                'note' => 'Alasan perpanjangan gratis wajib diisi.',
            ]);
        }

        $planPrice = PlanPrice::query()
            ->where('plan_id', $plan->id)
            ->where('billing_cycle', $cycle->value)
            ->first();

        if (! $planPrice) {
            throw ValidationException::withMessages([
                'billing_cycle' => 'Harga untuk paket dan siklus ini belum tersedia.',
            ]);
        }

        $method = isset($data['method'])
            ? ($data['method'] instanceof PaymentMethod ? $data['method'] : PaymentMethod::from((string) $data['method']))
            : PaymentMethod::Transfer;

        $timezone = (string) config('app.timezone', 'Asia/Jakarta');
        $paidAt = isset($data['paid_at']) && $data['paid_at'] !== ''
            ? CarbonImmutable::parse((string) $data['paid_at'], $timezone)
            : CarbonImmutable::now($timezone);

        $proofPath = null;
        if (isset($data['proof']) && $data['proof'] instanceof UploadedFile) {
            $proofPath = $data['proof']->store('payment-proofs', 'local');
        }

        $months = $cycle->durationMonths() * $quantity;
        $baseAmount = $isComplimentary ? 0 : ($planPrice->price * $quantity);
        $memberAmount = $isComplimentary ? 0 : ($extraMemberPacks * $planPrice->member_pack_price * $quantity);
        $couponCode = isset($data['coupon_code']) ? trim((string) $data['coupon_code']) : '';

        return DB::transaction(function () use (
            $workspace,
            $admin,
            $plan,
            $cycle,
            $quantity,
            $months,
            $baseAmount,
            $extraMemberPacks,
            $memberAmount,
            $couponCode,
            $isComplimentary,
            $method,
            $paidAt,
            $note,
            $proofPath,
            $timezone,
        ): Payment {
            /** @var Workspace $lockedWorkspace */
            $lockedWorkspace = Workspace::query()->lockForUpdate()->findOrFail($workspace->id);

            $coupon = null;
            $discountAmount = 0;
            $freeDays = 0;

            if (! $isComplimentary && $couponCode !== '') {
                $applied = $this->applyCoupon->handle(
                    $couponCode,
                    $lockedWorkspace,
                    $plan,
                    $cycle,
                    $baseAmount + $memberAmount,
                );
                $coupon = $applied['coupon'];
                $discountAmount = $applied['discount_amount'];
                $freeDays = $applied['free_days'];
            }

            $totalAmount = $isComplimentary ? 0 : max(0, $baseAmount + $memberAmount - $discountAmount);

            $today = CarbonImmutable::now($timezone)->startOfDay();
            $currentExpiresOn = $lockedWorkspace->expires_on
                ? CarbonImmutable::instance($lockedWorkspace->expires_on)->setTimezone($timezone)->startOfDay()
                : null;

            if ($currentExpiresOn !== null && $currentExpiresOn->greaterThanOrEqualTo($today)) {
                $startsOn = $currentExpiresOn->addDay();
                $endsOn = $currentExpiresOn->addMonths($months)->addDays($freeDays);
            } else {
                $startsOn = $today;
                $endsOn = $today->addMonths($months)->addDays($freeDays);
            }

            $payment = Payment::create([
                'workspace_id' => $lockedWorkspace->id,
                'plan_id' => $plan->id,
                'billing_cycle' => $cycle,
                'quantity' => $quantity,
                'months' => $months,
                'base_amount' => $baseAmount,
                'member_packs' => $extraMemberPacks,
                'member_amount' => $memberAmount,
                'discount_amount' => $discountAmount,
                'coupon_id' => $coupon?->id,
                'total_amount' => $totalAmount,
                'is_complimentary' => $isComplimentary,
                'method' => $method,
                'paid_at' => $paidAt,
                'status' => PaymentStatus::Paid,
                'note' => $note !== '' ? $note : null,
                'proof_path' => $proofPath,
                'recorded_by' => $admin->id,
            ]);

            if ($coupon !== null) {
                CouponRedemption::create([
                    'coupon_id' => $coupon->id,
                    'workspace_id' => $lockedWorkspace->id,
                    'payment_id' => $payment->id,
                    'discount_amount' => $discountAmount,
                    'free_days' => $freeDays,
                    'redeemed_at' => now(),
                ]);
            }

            SubscriptionPeriod::create([
                'workspace_id' => $lockedWorkspace->id,
                'plan_id' => $plan->id,
                'billing_cycle' => $cycle,
                'months' => $months,
                'starts_on' => $startsOn->toDateString(),
                'ends_on' => $endsOn->toDateString(),
                'payment_id' => $payment->id,
                'created_by' => $admin->id,
                'created_at' => now(),
            ]);

            $lockedWorkspace->update([
                'plan_id' => $plan->id,
                'billing_cycle' => $cycle,
                'extra_member_packs' => $extraMemberPacks,
                'expires_on' => $endsOn->toDateString(),
                'status' => WorkspaceStatus::Active,
            ]);

            $lockedWorkspace->owner()->update(['is_active' => true]);

            $this->activityLogger->log(
                workspaceId: $lockedWorkspace->id,
                actor: $admin,
                event: $isComplimentary ? 'payment.complimentary' : 'payment.recorded',
                description: $isComplimentary
                    ? "Perpanjangan gratis {$plan->name} ({$cycle->label()}) x{$quantity} untuk {$lockedWorkspace->name}"
                    : "Pembayaran {$plan->name} ({$cycle->label()}) x{$quantity} dicatat untuk {$lockedWorkspace->name}",
                subjectType: 'payment',
                subjectId: $payment->id,
                properties: [
                    'total_amount' => $totalAmount,
                    'months' => $months,
                    'ends_on' => $endsOn->toDateString(),
                    'is_complimentary' => $isComplimentary,
                ],
            );

            return $payment->fresh(['workspace', 'plan', 'recorder', 'subscriptionPeriod']) ?? $payment;
        });
    }
}

<?php

namespace App\Features\Admin\Coupons\Actions;

use App\Enums\BillingCycle;
use App\Enums\CouponType;
use App\Enums\PaymentStatus;
use App\Models\Coupon;
use App\Models\CouponRedemption;
use App\Models\Plan;
use App\Models\Workspace;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class ApplyCoupon
{
    /**
     * @return array{coupon: Coupon, discount_amount: int, free_days: int}
     */
    public function handle(
        string $code,
        ?Workspace $workspace,
        Plan $plan,
        BillingCycle $cycle,
        int $subtotal,
    ): array {
        $normalized = strtoupper(trim($code));

        if ($normalized === '') {
            throw ValidationException::withMessages([
                'coupon_code' => 'Masukkan kode kupon.',
            ]);
        }

        $coupon = Coupon::query()
            ->whereRaw('UPPER(code) = ?', [$normalized])
            ->first();

        if (! $coupon) {
            throw ValidationException::withMessages([
                'coupon_code' => 'Kode kupon tidak ditemukan.',
            ]);
        }

        if (! $coupon->is_active) {
            throw ValidationException::withMessages([
                'coupon_code' => 'Kupon ini sedang tidak aktif.',
            ]);
        }

        $timezone = (string) config('app.timezone', 'Asia/Jakarta');
        $today = CarbonImmutable::now($timezone)->startOfDay();

        if ($coupon->valid_from !== null && $today->lt($coupon->valid_from->startOfDay())) {
            throw ValidationException::withMessages([
                'coupon_code' => 'Kupon ini belum mulai berlaku.',
            ]);
        }

        if ($coupon->valid_until !== null && $today->gt($coupon->valid_until->startOfDay())) {
            throw ValidationException::withMessages([
                'coupon_code' => 'Masa berlaku kupon sudah habis.',
            ]);
        }

        if ($coupon->plan_id !== null && $coupon->plan_id !== $plan->id) {
            throw ValidationException::withMessages([
                'coupon_code' => 'Kupon tidak berlaku untuk paket yang dipilih.',
            ]);
        }

        if ($coupon->billing_cycle !== null && $coupon->billing_cycle !== $cycle) {
            throw ValidationException::withMessages([
                'coupon_code' => 'Kupon tidak berlaku untuk siklus tagihan yang dipilih.',
            ]);
        }

        if ($coupon->max_redemptions !== null) {
            $usedCount = CouponRedemption::query()
                ->where('coupon_id', $coupon->id)
                ->where(function ($query): void {
                    $query->whereNull('payment_id')
                        ->orWhereHas('payment', fn ($pq) => $pq->where('status', PaymentStatus::Paid->value));
                })
                ->count();

            if ($usedCount >= $coupon->max_redemptions) {
                throw ValidationException::withMessages([
                    'coupon_code' => 'Kuota pemakaian kupon sudah habis.',
                ]);
            }
        }

        if ($coupon->one_per_workspace && $workspace !== null) {
            $alreadyUsed = CouponRedemption::query()
                ->where('coupon_id', $coupon->id)
                ->where('workspace_id', $workspace->id)
                ->where(function ($query): void {
                    $query->whereNull('payment_id')
                        ->orWhereHas('payment', fn ($pq) => $pq->where('status', PaymentStatus::Paid->value));
                })
                ->exists();

            if ($alreadyUsed) {
                throw ValidationException::withMessages([
                    'coupon_code' => 'Kupon ini sudah pernah digunakan oleh pelanggan ini.',
                ]);
            }
        }

        $discountAmount = 0;
        $freeDays = 0;

        if ($coupon->type === CouponType::Percent) {
            $discountAmount = min($subtotal, (int) floor($subtotal * $coupon->value / 100));
        } elseif ($coupon->type === CouponType::Fixed) {
            $discountAmount = min($subtotal, $coupon->value);
        } elseif ($coupon->type === CouponType::FreeDays) {
            $freeDays = $coupon->value;
        }

        return [
            'coupon' => $coupon,
            'discount_amount' => max(0, $discountAmount),
            'free_days' => max(0, $freeDays),
        ];
    }
}

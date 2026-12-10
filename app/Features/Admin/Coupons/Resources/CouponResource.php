<?php

namespace App\Features\Admin\Coupons\Resources;

use App\Enums\CouponType;
use App\Models\Coupon;
use App\Models\CouponRedemption;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Coupon
 */
class CouponResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $typeLabel = $this->type->label();
        $valueFormatted = match ($this->type) {
            CouponType::Percent => "{$this->value}%",
            CouponType::Fixed => 'Rp '.number_format($this->value, 0, ',', '.'),
            CouponType::FreeDays => "+{$this->value} hari",
        };

        return [
            'id' => $this->id,
            'code' => $this->code,
            'name' => $this->name,
            'type' => $this->type->value,
            'typeLabel' => $typeLabel,
            'value' => $this->value,
            'valueFormatted' => $valueFormatted,
            'planId' => $this->plan_id,
            'planName' => $this->plan?->name ?? 'Semua paket',
            'billingCycle' => $this->billing_cycle?->value,
            'billingCycleLabel' => $this->billing_cycle?->label() ?? 'Semua siklus',
            'validFrom' => $this->valid_from?->format('Y-m-d'),
            'validUntil' => $this->valid_until?->format('Y-m-d'),
            'maxRedemptions' => $this->max_redemptions,
            'onePerWorkspace' => $this->one_per_workspace,
            'isActive' => $this->is_active,
            'note' => $this->note ?? '',
            'redemptionsCount' => (int) ($this->paid_redemptions_count ?? $this->redemptions_count ?? 0),
            'redemptions' => $this->whenLoaded('redemptions', function () {
                return $this->redemptions
                    ->sortByDesc('redeemed_at')
                    ->values()
                    ->map(fn (CouponRedemption $r) => [
                        'id' => $r->id,
                        'workspaceName' => $r->workspace?->name ?? '-',
                        'discountAmount' => $r->discount_amount,
                        'freeDays' => $r->free_days,
                        'redeemedAt' => $r->redeemed_at->format('Y-m-d H:i'),
                        'paymentStatus' => $r->payment?->status?->value ?? 'paid',
                    ])
                    ->all();
            }),
        ];
    }
}

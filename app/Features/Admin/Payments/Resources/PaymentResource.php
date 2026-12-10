<?php

namespace App\Features\Admin\Payments\Resources;

use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Payment
 */
class PaymentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'workspaceId' => $this->workspace_id,
            'workspaceName' => $this->workspace?->name ?? 'Pelanggan terhapus',
            'planId' => $this->plan_id,
            'planName' => $this->plan?->name ?? '-',
            'planCode' => $this->plan?->code?->value ?? 'starter',
            'billingCycle' => $this->billing_cycle->value,
            'billingCycleLabel' => $this->billing_cycle->label(),
            'quantity' => $this->quantity,
            'months' => $this->months,
            'baseAmount' => $this->base_amount,
            'memberPacks' => $this->member_packs,
            'memberAmount' => $this->member_amount,
            'discountAmount' => $this->discount_amount,
            'totalAmount' => $this->total_amount,
            'isComplimentary' => $this->is_complimentary,
            'method' => $this->method->value,
            'methodLabel' => $this->method->label(),
            'paidAt' => $this->paid_at->format('Y-m-d'),
            'status' => $this->status->value,
            'statusLabel' => $this->status->label(),
            'note' => $this->note,
            'hasProof' => $this->proof_path !== null && $this->proof_path !== '',
            'proofUrl' => $this->proof_path ? route('admin.payments.proof', $this->id) : null,
            'recorderName' => $this->recorder?->name ?? '-',
            'voidedAt' => $this->voided_at?->format('Y-m-d H:i'),
            'voidReason' => $this->void_reason,
            'periodStartsOn' => $this->subscriptionPeriod?->starts_on?->format('Y-m-d'),
            'periodEndsOn' => $this->subscriptionPeriod?->ends_on?->format('Y-m-d'),
        ];
    }
}

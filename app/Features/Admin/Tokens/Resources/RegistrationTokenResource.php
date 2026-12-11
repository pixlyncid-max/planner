<?php

namespace App\Features\Admin\Tokens\Resources;

use App\Enums\PaymentStatus;
use App\Enums\RegistrationTokenStatus;
use App\Models\RegistrationToken;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin RegistrationToken
 */
class RegistrationTokenResource extends JsonResource
{
    private const MONTHS_ID = [
        1 => 'Jan', 2 => 'Feb', 3 => 'Mar', 4 => 'Apr', 5 => 'Mei', 6 => 'Jun',
        7 => 'Jul', 8 => 'Agu', 9 => 'Sep', 10 => 'Okt', 11 => 'Nov', 12 => 'Des',
    ];

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $isExpired = $this->isExpired();
        $effectiveStatus = $isExpired ? 'expired' : $this->status->value;
        $effectiveLabel = match ($effectiveStatus) {
            'available' => 'Tersedia',
            'redeemed' => 'Terpakai',
            'revoked' => 'Dicabut',
            'expired' => 'Kedaluwarsa',
            default => $this->status->label(),
        };

        $planName = $this->plan?->name ?? 'Starter';
        $cycleLabel = $this->billing_cycle->label();
        $registerUrl = url('/daftar');

        return [
            'id' => $this->id,
            'code' => $this->code,
            'planName' => $planName,
            'planCode' => $this->plan?->code?->value,
            'billingCycle' => $this->billing_cycle->value,
            'billingCycleLabel' => $cycleLabel,
            'quantity' => $this->quantity,
            'months' => $this->months,
            'extraMemberPacks' => $this->extra_member_packs,
            'label' => $this->label,
            'batchRef' => $this->batch_ref,
            'validUntil' => $this->valid_until?->toDateString(),
            'validUntilLabel' => $this->formatDate($this->valid_until),
            'status' => $this->status->value,
            'effectiveStatus' => $effectiveStatus,
            'effectiveStatusLabel' => $effectiveLabel,
            'canRevoke' => $this->status === RegistrationTokenStatus::Available,
            'redeemedAtLabel' => $this->formatDate($this->redeemed_at),
            'redeemedBy' => $this->redeemedByUser ? [
                'id' => $this->redeemedByUser->id,
                'name' => $this->redeemedByUser->name,
                'email' => $this->redeemedByUser->email,
            ] : null,
            'revokeReason' => $this->revoke_reason,
            'hasPaidPayment' => $this->payment !== null && $this->payment->status === PaymentStatus::Paid,
            'paymentTotal' => $this->payment?->total_amount,
            'shareMessage' => "Kode redeem Content Planner Anda: {$this->code}. Paket {$planName} {$cycleLabel} ({$this->months} bulan). Daftar di {$registerUrl}",
        ];
    }

    private function formatDate(?CarbonInterface $date): ?string
    {
        if ($date === null) {
            return null;
        }

        return sprintf('%02d %s %04d', $date->day, self::MONTHS_ID[$date->month] ?? '', $date->year);
    }
}

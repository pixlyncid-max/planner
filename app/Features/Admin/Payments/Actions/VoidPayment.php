<?php

namespace App\Features\Admin\Payments\Actions;

use App\Enums\PaymentStatus;
use App\Models\Payment;
use App\Models\SubscriptionPeriod;
use App\Models\User;
use App\Models\Workspace;
use App\Support\ActivityLogger;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class VoidPayment
{
    public function __construct(private readonly ActivityLogger $activityLogger) {}

    public function handle(Payment $payment, User $admin, string $reason): Payment
    {
        $trimmedReason = trim($reason);
        if ($trimmedReason === '') {
            throw ValidationException::withMessages([
                'reason' => 'Alasan pembatalan wajib diisi.',
            ]);
        }

        if ($payment->status === PaymentStatus::Void) {
            throw ValidationException::withMessages([
                'status' => 'Pembayaran ini sudah dibatalkan sebelumnya.',
            ]);
        }

        return DB::transaction(function () use ($payment, $admin, $trimmedReason): Payment {
            /** @var Payment $lockedPayment */
            $lockedPayment = Payment::query()->lockForUpdate()->findOrFail($payment->id);

            /** @var Workspace $lockedWorkspace */
            $lockedWorkspace = Workspace::query()->withTrashed()->lockForUpdate()->findOrFail($lockedPayment->workspace_id);

            $lockedPayment->update([
                'status' => PaymentStatus::Void,
                'voided_at' => now(),
                'voided_by' => $admin->id,
                'void_reason' => $trimmedReason,
            ]);

            SubscriptionPeriod::query()
                ->where('payment_id', $lockedPayment->id)
                ->delete();

            $latestEndsOn = SubscriptionPeriod::query()
                ->where('workspace_id', $lockedWorkspace->id)
                ->max('ends_on');

            $lockedWorkspace->update([
                'expires_on' => $latestEndsOn,
            ]);

            $this->activityLogger->log(
                workspaceId: $lockedWorkspace->id,
                actor: $admin,
                event: 'payment.voided',
                description: "Pembayaran #{$lockedPayment->id} dibatalkan: {$trimmedReason}",
                subjectType: 'payment',
                subjectId: $lockedPayment->id,
                properties: [
                    'reason' => $trimmedReason,
                    'recalculated_expires_on' => $latestEndsOn,
                ],
            );

            return $lockedPayment->fresh(['workspace', 'plan', 'recorder']) ?? $lockedPayment;
        });
    }
}

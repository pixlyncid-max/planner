<?php

namespace App\Features\Admin\Tokens\Actions;

use App\Enums\PaymentStatus;
use App\Enums\RegistrationTokenStatus;
use App\Models\RegistrationToken;
use App\Models\User;
use App\Support\ActivityLogger;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RevokeToken
{
    public function __construct(
        private readonly ActivityLogger $activityLogger,
    ) {}

    /**
     * @throws ValidationException
     */
    public function handle(
        RegistrationToken $token,
        User $admin,
        string $reason,
        bool $voidPayment = false,
    ): RegistrationToken {
        if ($token->status !== RegistrationTokenStatus::Available) {
            throw ValidationException::withMessages([
                'token' => 'Hanya token berstatus Tersedia yang dapat dicabut.',
            ]);
        }

        DB::transaction(function () use ($token, $admin, $reason, $voidPayment): void {
            $token->update([
                'status' => RegistrationTokenStatus::Revoked,
                'revoked_at' => now(),
                'revoked_by' => $admin->id,
                'revoke_reason' => trim($reason),
            ]);

            if ($voidPayment) {
                $payment = $token->payment()->where('status', PaymentStatus::Paid->value)->first();
                if ($payment !== null) {
                    $payment->update([
                        'status' => PaymentStatus::Void,
                        'voided_at' => now(),
                        'voided_by' => $admin->id,
                        'void_reason' => 'Token dicabut: '.trim($reason),
                    ]);

                    $this->activityLogger->log(
                        workspaceId: null,
                        actor: $admin,
                        event: 'payment.voided',
                        description: "Pembayaran token {$token->code} dibatalkan",
                        subjectType: 'payment',
                        subjectId: $payment->id,
                        properties: ['reason' => trim($reason)],
                    );
                }
            }

            $this->activityLogger->log(
                workspaceId: null,
                actor: $admin,
                event: 'token.revoked',
                description: "Admin mencabut token {$token->code}",
                subjectType: 'registration_token',
                subjectId: $token->id,
                properties: ['reason' => trim($reason), 'void_payment' => $voidPayment],
            );
        });

        return $token->fresh();
    }
}

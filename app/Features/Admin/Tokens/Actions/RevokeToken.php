<?php

namespace App\Features\Admin\Tokens\Actions;

use App\Enums\RegistrationTokenStatus;
use App\Models\RegistrationToken;
use App\Models\User;
use App\Support\ActivityLogger;
use Illuminate\Validation\ValidationException;

class RevokeToken
{
    public function __construct(
        private readonly ActivityLogger $activityLogger,
    ) {}

    /**
     * @throws ValidationException
     */
    public function handle(RegistrationToken $token, User $admin, string $reason): RegistrationToken
    {
        if ($token->status !== RegistrationTokenStatus::Available) {
            throw ValidationException::withMessages([
                'token' => 'Hanya token berstatus Tersedia yang dapat dicabut.',
            ]);
        }

        $token->update([
            'status' => RegistrationTokenStatus::Revoked,
            'revoked_at' => now(),
            'revoked_by' => $admin->id,
            'revoke_reason' => trim($reason),
        ]);

        $this->activityLogger->log(
            workspaceId: null,
            actor: $admin,
            event: 'token.revoked',
            description: "Admin mencabut token {$token->code}",
            subjectType: 'registration_token',
            subjectId: $token->id,
            properties: ['reason' => trim($reason)],
        );

        return $token->fresh();
    }
}

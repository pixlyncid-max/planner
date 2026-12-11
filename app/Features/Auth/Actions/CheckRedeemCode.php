<?php

namespace App\Features\Auth\Actions;

use App\Enums\RegistrationTokenStatus;
use App\Models\AppSetting;
use App\Models\RegistrationToken;
use App\Support\ActivityLogger;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;

class CheckRedeemCode
{
    public const UNIFORM_ERROR = 'Kode tidak valid atau sudah dipakai. Hubungi admin bila Anda yakin kode ini benar.';

    public function __construct(
        private readonly ActivityLogger $activityLogger,
    ) {}

    public static function normalize(string $raw): string
    {
        $clean = strtoupper((string) preg_replace('/[^A-Z0-9]/i', '', $raw));

        if (str_starts_with($clean, 'CP')) {
            $clean = substr($clean, 2);
        }

        if (strlen($clean) !== 12) {
            return '';
        }

        return 'CP-'.implode('-', str_split($clean, 4));
    }

    /**
     * Validate a redeem code without locking it.
     *
     * @return array{token_id: int, code: string, summary: string, plan_name: string, billing_cycle_label: string, months: int, extra_member_packs: int}
     *
     * @throws ValidationException
     */
    public function handle(string $rawCode, string $ip): array
    {
        if (AppSetting::getValue('registration_enabled', '1') !== '1') {
            throw ValidationException::withMessages([
                'code' => 'Pendaftaran sedang ditutup. Hubungi admin.',
            ]);
        }

        $maxAttempts = max(1, (int) AppSetting::getValue('token_max_attempts', '5'));
        $windowMinutes = max(1, (int) AppSetting::getValue('token_attempt_window_minutes', '10'));
        $throttleKey = 'redeem-check:'.$ip;

        if (RateLimiter::tooManyAttempts($throttleKey, $maxAttempts)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            $minutes = max(1, (int) ceil($seconds / 60));

            throw ValidationException::withMessages([
                'code' => "Terlalu banyak percobaan. Coba lagi dalam {$minutes} menit.",
                'retry_after' => (string) $seconds,
            ]);
        }

        $normalized = self::normalize($rawCode);
        $token = $normalized !== ''
            ? RegistrationToken::query()->with('plan')->where('code', $normalized)->first()
            : null;

        $isValid = $token !== null
            && $token->status === RegistrationTokenStatus::Available
            && ($token->valid_until === null || $token->valid_until->gte(now()->startOfDay()));

        if (! $isValid) {
            RateLimiter::hit($throttleKey, $windowMinutes * 60);

            $this->activityLogger->log(
                workspaceId: null,
                actor: null,
                event: 'token.check_failed',
                description: 'Percobaan cek kode redeem gagal',
                properties: [
                    'code_prefix' => $normalized !== '' ? substr($normalized, 0, 7) : 'invalid',
                    'ip' => $ip,
                ],
            );

            throw ValidationException::withMessages([
                'code' => self::UNIFORM_ERROR,
            ]);
        }

        $planName = $token->plan?->name ?? 'Starter';
        $cycleLabel = $token->billing_cycle->label();
        $monthsLabel = $token->months.' bulan';

        return [
            'token_id' => $token->id,
            'code' => $token->code,
            'plan_name' => $planName,
            'billing_cycle_label' => $cycleLabel,
            'months' => $token->months,
            'extra_member_packs' => $token->extra_member_packs,
            'summary' => "Kode valid: Paket {$planName}, {$cycleLabel}, {$monthsLabel}",
        ];
    }
}

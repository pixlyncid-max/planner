<?php

namespace Database\Factories;

use App\Enums\BillingCycle;
use App\Enums\RegistrationTokenStatus;
use App\Models\Plan;
use App\Models\RegistrationToken;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<RegistrationToken>
 */
class RegistrationTokenFactory extends Factory
{
    private const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

    public function definition(): array
    {
        return [
            'code' => self::generateCode(),
            'plan_id' => Plan::factory(),
            'billing_cycle' => BillingCycle::Monthly,
            'quantity' => 1,
            'months' => 1,
            'extra_member_packs' => 0,
            'label' => null,
            'batch_ref' => null,
            'valid_until' => now()->addDays(30)->toDateString(),
            'status' => RegistrationTokenStatus::Available,
        ];
    }

    public static function generateCode(): string
    {
        $alphabet = self::ALPHABET;
        $max = strlen($alphabet) - 1;
        $segments = [];

        for ($s = 0; $s < 3; $s++) {
            $chunk = '';
            for ($i = 0; $i < 4; $i++) {
                $chunk .= $alphabet[random_int(0, $max)];
            }
            $segments[] = $chunk;
        }

        return 'CP-'.implode('-', $segments);
    }
}

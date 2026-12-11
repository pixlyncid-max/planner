<?php

namespace App\Features\Admin\Tokens\Actions;

use App\Enums\BillingCycle;
use App\Enums\RegistrationTokenStatus;
use App\Models\Plan;
use App\Models\RegistrationToken;
use App\Models\User;
use App\Support\ActivityLogger;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class GenerateTokens
{
    private const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

    public function __construct(
        private readonly ActivityLogger $activityLogger,
    ) {}

    /**
     * @param  array{plan_id: int, billing_cycle: string, quantity: int, extra_member_packs?: int, token_count: int, label?: string|null, valid_until?: string|null}  $data
     * @return array{batch_ref: string, tokens: Collection<int, RegistrationToken>}
     */
    public function handle(User $admin, array $data): array
    {
        $plan = Plan::query()->findOrFail($data['plan_id']);
        $billingCycle = BillingCycle::from((string) $data['billing_cycle']);
        $quantity = max(1, (int) $data['quantity']);
        $months = $quantity * $billingCycle->durationMonths();
        $extraMemberPacks = $plan->can_add_members ? max(0, (int) ($data['extra_member_packs'] ?? 0)) : 0;
        $tokenCount = min(100, max(1, (int) $data['token_count']));
        $label = isset($data['label']) && trim((string) $data['label']) !== '' ? trim((string) $data['label']) : null;
        $validUntil = isset($data['valid_until']) && $data['valid_until'] !== '' ? (string) $data['valid_until'] : null;
        $batchRef = 'B-'.now()->format('YmdHis').'-'.Str::upper(Str::random(4));

        $tokens = DB::transaction(function () use (
            $admin,
            $plan,
            $billingCycle,
            $quantity,
            $months,
            $extraMemberPacks,
            $tokenCount,
            $label,
            $validUntil,
            $batchRef,
        ): Collection {
            $created = collect();

            for ($i = 0; $i < $tokenCount; $i++) {
                $code = $this->generateUniqueCode();

                $created->push(RegistrationToken::create([
                    'code' => $code,
                    'plan_id' => $plan->id,
                    'billing_cycle' => $billingCycle,
                    'quantity' => $quantity,
                    'months' => $months,
                    'extra_member_packs' => $extraMemberPacks,
                    'label' => $label,
                    'batch_ref' => $batchRef,
                    'valid_until' => $validUntil,
                    'status' => RegistrationTokenStatus::Available,
                    'created_by' => $admin->id,
                ]));
            }

            $this->activityLogger->log(
                workspaceId: null,
                actor: $admin,
                event: 'token.generated',
                description: "Admin membuat {$tokenCount} token pendaftaran ({$plan->name} {$billingCycle->label()})",
                properties: [
                    'batch_ref' => $batchRef,
                    'count' => $tokenCount,
                    'plan_code' => $plan->code->value,
                ],
            );

            return $created;
        });

        return [
            'batch_ref' => $batchRef,
            'tokens' => $tokens,
        ];
    }

    private function generateUniqueCode(): string
    {
        $alphabet = self::ALPHABET;
        $max = strlen($alphabet) - 1;

        do {
            $segments = [];
            for ($s = 0; $s < 3; $s++) {
                $chunk = '';
                for ($i = 0; $i < 4; $i++) {
                    $chunk .= $alphabet[random_int(0, $max)];
                }
                $segments[] = $chunk;
            }
            $code = 'CP-'.implode('-', $segments);
        } while (RegistrationToken::query()->where('code', $code)->exists());

        return $code;
    }
}

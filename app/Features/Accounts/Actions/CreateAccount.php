<?php

namespace App\Features\Accounts\Actions;

use App\Enums\Platform;
use App\Models\Account;
use App\Models\User;
use App\Support\PlanLimits;
use Illuminate\Validation\ValidationException;

class CreateAccount
{
    public function __construct(private readonly PlanLimits $planLimits) {}

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function handle(User $actor, array $attributes): Account
    {
        $workspace = $actor->workspace()->with('plan')->firstOrFail();

        if (! $this->planLimits->canAddAccount($workspace)) {
            throw ValidationException::withMessages([
                'limit' => $this->planLimits->accountLimitMessage($workspace),
            ]);
        }

        $nextOrder = ((int) Account::query()->max('sort_order')) + 1;

        return Account::create([
            'workspace_id' => $workspace->id,
            'user_id' => $actor->id,
            'name' => $attributes['name'],
            'platform' => $attributes['platform'] ?? Platform::Instagram->value,
            'color' => $attributes['color'],
            'weekly_target' => (int) ($attributes['weekly_target'] ?? 0),
            'monthly_target' => (int) ($attributes['monthly_target'] ?? 0),
            'sort_order' => $nextOrder,
        ]);
    }
}

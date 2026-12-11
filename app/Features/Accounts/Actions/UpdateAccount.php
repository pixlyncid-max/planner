<?php

namespace App\Features\Accounts\Actions;

use App\Models\Account;

class UpdateAccount
{
    /**
     * @param  array<string, mixed>  $attributes
     */
    public function handle(Account $account, array $attributes): Account
    {
        $account->update([
            'name' => $attributes['name'],
            'platform' => $attributes['platform'] ?? $account->platform,
            'color' => $attributes['color'],
            'weekly_target' => (int) ($attributes['weekly_target'] ?? 0),
            'monthly_target' => (int) ($attributes['monthly_target'] ?? $account->monthly_target ?? 0),
        ]);

        return $account;
    }
}

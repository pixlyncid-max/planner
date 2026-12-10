<?php

namespace App\Actions\Accounts;

use App\Models\Account;

class ArchiveAccount
{
    /**
     * Archive the given account without deleting it or its contents.
     */
    public function handle(Account $account): Account
    {
        if ($account->archived_at === null) {
            $account->forceFill([
                'archived_at' => now(),
            ])->save();
        }

        return $account;
    }
}

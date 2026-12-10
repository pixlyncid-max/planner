<?php

namespace App\Features\Accounts\Actions;

use App\Models\Account;

class ArchiveAccount
{
    public function handle(Account $account): void
    {
        $account->update(['archived_at' => now()]);
    }
}

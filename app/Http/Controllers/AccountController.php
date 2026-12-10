<?php

namespace App\Http\Controllers;

use App\Actions\Accounts\ArchiveAccount;
use App\Http\Requests\StoreAccountRequest;
use App\Http\Requests\UpdateAccountRequest;
use App\Models\Account;
use Illuminate\Http\RedirectResponse;

class AccountController extends Controller
{
    public function store(StoreAccountRequest $request): RedirectResponse
    {
        $nextOrder = ((int) Account::query()->max('sort_order')) + 1;

        Account::create([
            ...$request->validated(),
            'sort_order' => $nextOrder,
        ]);

        return back()->with('success', 'Akun ditambahkan');
    }

    public function update(UpdateAccountRequest $request, Account $account): RedirectResponse
    {
        $account->update($request->validated());

        return back()->with('success', 'Akun diperbarui');
    }

    public function archive(Account $account, ArchiveAccount $action): RedirectResponse
    {
        $action->handle($account);

        return back()->with('success', 'Akun diarsipkan');
    }
}

<?php

namespace App\Features\Accounts\Controllers;

use App\Features\Accounts\Actions\ArchiveAccount;
use App\Features\Accounts\Actions\CreateAccount;
use App\Features\Accounts\Actions\UpdateAccount;
use App\Features\Accounts\Requests\StoreAccountRequest;
use App\Features\Accounts\Requests\UpdateAccountRequest;
use App\Http\Controllers\Controller;
use App\Models\Account;
use Illuminate\Http\RedirectResponse;

class AccountController extends Controller
{
    public function store(StoreAccountRequest $request, CreateAccount $action): RedirectResponse
    {
        $this->authorize('create', Account::class);

        $action->handle($request->user(), $request->validated());

        return back()->with('success', 'Akun ditambahkan');
    }

    public function update(UpdateAccountRequest $request, Account $account, UpdateAccount $action): RedirectResponse
    {
        $this->authorize('update', $account);

        $action->handle($account, $request->validated());

        return back()->with('success', 'Akun diperbarui');
    }

    public function archive(Account $account, ArchiveAccount $action): RedirectResponse
    {
        $this->authorize('delete', $account);

        $action->handle($account);

        return back()->with('success', 'Akun diarsipkan');
    }
}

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
        $userId = $request->user()->id;
        $nextOrder = ((int) Account::query()->forUser($userId)->max('sort_order')) + 1;

        Account::create([
            ...$request->validated(),
            'user_id' => $userId,
            'sort_order' => $nextOrder,
        ]);

        return back()->with('success', 'Akun ditambahkan');
    }

    public function update(UpdateAccountRequest $request, Account $account): RedirectResponse
    {
        abort_if($account->user_id !== $request->user()->id, 403);

        $account->update($request->validated());

        return back()->with('success', 'Akun diperbarui');
    }

    public function archive(Account $account, ArchiveAccount $action): RedirectResponse
    {
        abort_if($account->user_id !== request()->user()->id, 403);

        $action->handle($account);

        return back()->with('success', 'Akun diarsipkan');
    }
}

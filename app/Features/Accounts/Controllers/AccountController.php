<?php

namespace App\Features\Accounts\Controllers;

use App\Enums\ContentStatus;
use App\Enums\Platform;
use App\Features\Accounts\Actions\ArchiveAccount;
use App\Features\Accounts\Actions\CreateAccount;
use App\Features\Accounts\Actions\UpdateAccount;
use App\Features\Accounts\Requests\StoreAccountRequest;
use App\Features\Accounts\Requests\UpdateAccountRequest;
use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Content;
use App\Services\WeeklyTargetProgress;
use App\Support\Palette;
use App\Support\PlanLimits;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    public function index(Request $request, PlanLimits $planLimits, WeeklyTargetProgress $targetProgress): Response
    {
        $user = $request->user();
        $workspace = $user->workspace()->with('plan')->firstOrFail();

        $accounts = Account::query()
            ->active()
            ->withCount('contents')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $weeklyCounts = $targetProgress->countsByAccount($workspace->id);
        $monthlyCounts = Content::query()
            ->forWorkspace($workspace->id)
            ->whereIn('status', [ContentStatus::Scheduled->value, ContentStatus::Published->value])
            ->whereBetween('publish_date', [now()->startOfMonth()->toDateString(), now()->endOfMonth()->toDateString()])
            ->selectRaw('account_id, COUNT(*) as total')
            ->groupBy('account_id')
            ->pluck('total', 'account_id');

        $platforms = array_map(fn (Platform $platform) => [
            'id' => $platform->value,
            'label' => $platform->label(),
        ], Platform::cases());

        return Inertia::render('Accounts/Index', [
            'accounts' => $accounts->map(fn (Account $account) => [
                'id' => $account->id,
                'name' => $account->name,
                'platform' => $account->platform->value,
                'platformLabel' => $account->platform->label(),
                'color' => $account->color,
                'weeklyTarget' => $account->weekly_target,
                'monthlyTarget' => $account->monthly_target,
                'weeklyCount' => (int) ($weeklyCounts[$account->id] ?? 0),
                'monthlyCount' => (int) ($monthlyCounts[$account->id] ?? 0),
                'contentCount' => (int) ($account->contents_count ?? 0),
            ])->values(),
            'platforms' => $platforms,
            'palette' => Palette::ACCOUNT_COLORS,
            'accountUsage' => $planLimits->accountUsage($workspace),
            'accountLimitMessage' => $planLimits->accountLimitMessage($workspace),
            'adminContact' => $planLimits->adminContact(),
        ]);
    }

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

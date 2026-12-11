<?php

namespace App\Http\Controllers\Admin;

use App\Enums\BillingCycle;
use App\Enums\PaymentMethod;
use App\Enums\Role;
use App\Enums\WorkspaceStatus;
use App\Features\Admin\Customers\Actions\CreateCustomer;
use App\Features\Admin\Customers\Actions\ResetCustomerPassword;
use App\Features\Admin\Customers\Actions\SoftDeleteCustomer;
use App\Features\Admin\Customers\Actions\UpdateCustomer;
use App\Features\Admin\Plans\Resources\AdminPlanResource;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreUserRequest;
use App\Http\Requests\Admin\UpdateUserRequest;
use App\Http\Resources\AdminUserResource;
use App\Models\Plan;
use App\Models\SubscriptionPeriod;
use App\Models\User;
use App\Support\ActivityLogger;
use App\Support\SubscriptionState;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request, SubscriptionState $subscriptionState): Response
    {
        $search = trim((string) $request->query('q', ''));

        $query = User::query()
            ->where('role', Role::Owner->value)
            ->with([
                'workspace' => fn ($q) => $q->with('plan')->withCount(['accounts', 'contents', 'users']),
            ])
            ->orderByDesc('id');

        if ($search !== '') {
            $pattern = '%'.$search.'%';
            $query->where(function ($q) use ($pattern): void {
                $q->where('name', 'like', $pattern)
                    ->orWhere('email', 'like', $pattern)
                    ->orWhere('username', 'like', $pattern);
            });
        }

        $users = $query->get();

        $allCustomers = User::query()
            ->where('role', Role::Owner->value)
            ->with('workspace')
            ->get();

        $activeCount = $allCustomers->filter(function (User $u) use ($subscriptionState): bool {
            if (! $u->workspace) {
                return false;
            }

            return $subscriptionState->evaluate($u->workspace)['canWrite'];
        })->count();

        $plans = Plan::query()
            ->with('prices')
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Admin/Users/Index', [
            'users' => AdminUserResource::collection($users)->resolve($request),
            'filters' => [
                'q' => $search,
            ],
            'stats' => [
                'total' => $allCustomers->count(),
                'active' => $activeCount,
                'expired' => $allCustomers->count() - $activeCount,
            ],
            'plans' => AdminPlanResource::collection($plans)->resolve($request),
            'methods' => collect(PaymentMethod::cases())->map(fn (PaymentMethod $m) => [
                'value' => $m->value,
                'label' => $m->label(),
            ])->all(),
        ]);
    }

    public function store(StoreUserRequest $request, CreateCustomer $createCustomer): RedirectResponse
    {
        $admin = $request->user();
        abort_if($admin === null, 403);

        $createCustomer->handle($admin, $request->validated());

        return back()->with('success', 'Pelanggan ditambahkan.');
    }

    public function update(UpdateUserRequest $request, User $user, UpdateCustomer $updateCustomer): RedirectResponse
    {
        abort_if($user->isAdmin(), 403);
        $admin = $request->user();
        abort_if($admin === null, 403);

        $updateCustomer->handle($user, $admin, $request->validated());

        return back()->with('success', 'Data pelanggan diperbarui.');
    }

    public function resetPassword(Request $request, User $user, ResetCustomerPassword $action): RedirectResponse
    {
        abort_if($user->isAdmin(), 403);
        $admin = $request->user();
        abort_if($admin === null, 403);

        $validated = $request->validate([
            'password' => ['required', 'string', 'min:8'],
        ], [
            'password.required' => 'Masukkan kata sandi baru.',
            'password.min' => 'Kata sandi minimal 8 karakter.',
        ]);

        $action->handle($user, $admin, (string) $validated['password']);

        return back()->with('success', 'Kata sandi pelanggan direset.');
    }

    public function renew(Request $request, User $user): RedirectResponse
    {
        abort_if($user->isAdmin() || $user->workspace === null, 403);

        $workspace = $user->workspace;
        $cycle = BillingCycle::tryFrom((string) $request->input('plan', ''))
            ?? $workspace->billing_cycle
            ?? BillingCycle::Monthly;

        $baseDate = ($workspace->expires_on && $workspace->expires_on->isFuture())
            ? CarbonImmutable::instance($workspace->expires_on)
            : CarbonImmutable::now();

        $newExpiresOn = $baseDate->addMonths($cycle->durationMonths())->toDateString();

        DB::transaction(function () use ($user, $workspace, $cycle, $baseDate, $newExpiresOn): void {
            $workspace->update([
                'billing_cycle' => $cycle,
                'expires_on' => $newExpiresOn,
                'status' => WorkspaceStatus::Active,
            ]);

            $user->update(['is_active' => true]);

            SubscriptionPeriod::create([
                'workspace_id' => $workspace->id,
                'plan_id' => $workspace->plan_id,
                'billing_cycle' => $cycle,
                'months' => $cycle->durationMonths(),
                'starts_on' => $baseDate->toDateString(),
                'ends_on' => $newExpiresOn,
                'created_by' => auth()->id(),
                'created_at' => now(),
            ]);
        });

        return back()->with('success', 'Langganan diperpanjang');
    }

    public function toggleActive(Request $request, User $user, ActivityLogger $activityLogger): RedirectResponse
    {
        abort_if($user->isAdmin(), 403);
        $admin = $request->user();
        abort_if($admin === null, 403);

        $nextActive = ! $user->is_active;

        DB::transaction(function () use ($user, $admin, $nextActive, $activityLogger): void {
            $user->update(['is_active' => $nextActive]);

            if ($user->workspace) {
                $user->workspace->update([
                    'status' => $nextActive ? WorkspaceStatus::Active : WorkspaceStatus::Suspended,
                ]);
            }

            $activityLogger->log(
                workspaceId: $user->workspace_id,
                actor: $admin,
                event: $nextActive ? 'customer.activated' : 'customer.suspended',
                description: $nextActive
                    ? "Pelanggan {$user->name} diaktifkan"
                    : "Pelanggan {$user->name} dinonaktifkan",
                subjectType: 'user',
                subjectId: $user->id,
            );
        });

        return back()->with('success', $nextActive ? 'Pelanggan diaktifkan.' : 'Pelanggan dinonaktifkan.');
    }

    public function destroy(Request $request, User $user, SoftDeleteCustomer $action): RedirectResponse
    {
        abort_if($user->isAdmin(), 403);
        $admin = $request->user();
        abort_if($admin === null, 403);

        $action->handle($user, $admin);

        return back()->with('success', 'Pelanggan dihapus.');
    }
}

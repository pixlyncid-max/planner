<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Users\ProvisionUserDefaults;
use App\Enums\BillingCycle;
use App\Enums\PlanCode;
use App\Enums\Role;
use App\Enums\WorkspaceStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreUserRequest;
use App\Http\Requests\Admin\UpdateUserRequest;
use App\Http\Resources\AdminUserResource;
use App\Models\Plan;
use App\Models\SubscriptionPeriod;
use App\Models\User;
use App\Models\Workspace;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('q', ''));

        $query = User::query()
            ->where('role', Role::Owner->value)
            ->with(['workspace' => fn ($q) => $q->withCount(['accounts', 'contents'])])
            ->orderByDesc('id');

        if ($search !== '') {
            $pattern = '%'.$search.'%';
            $query->where(function ($q) use ($pattern): void {
                $q->where('name', 'like', $pattern)
                    ->orWhere('email', 'like', $pattern);
            });
        }

        $users = $query->get();

        $allCustomers = User::query()
            ->where('role', Role::Owner->value)
            ->with('workspace')
            ->get();
        $activeCount = $allCustomers->filter(fn (User $u) => $u->hasActiveSubscription())->count();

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
        ]);
    }

    public function store(StoreUserRequest $request, ProvisionUserDefaults $provision): RedirectResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated, $provision): void {
            $plan = Plan::query()->where('code', PlanCode::Starter->value)->first()
                ?? Plan::query()->first()
                ?? Plan::factory()->starter()->create();

            $billingCycle = BillingCycle::from($validated['subscription_plan']);
            $expiresOn = CarbonImmutable::parse($validated['subscription_ends_at'])->toDateString();
            $isActive = (bool) $validated['is_active'];

            $workspace = Workspace::create([
                'name' => $validated['name'],
                'plan_id' => $plan->id,
                'billing_cycle' => $billingCycle,
                'status' => $isActive ? WorkspaceStatus::Active : WorkspaceStatus::Suspended,
                'expires_on' => $expiresOn,
                'created_by' => auth()->id(),
            ]);

            $user = User::create([
                'workspace_id' => $workspace->id,
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => $validated['password'],
                'role' => Role::Owner,
                'is_active' => $isActive,
                'must_change_password' => false,
                'email_verified_at' => now(),
            ]);

            SubscriptionPeriod::create([
                'workspace_id' => $workspace->id,
                'plan_id' => $plan->id,
                'billing_cycle' => $billingCycle,
                'months' => $billingCycle->durationMonths(),
                'starts_on' => now()->toDateString(),
                'ends_on' => $expiresOn,
                'created_by' => auth()->id(),
                'created_at' => now(),
            ]);

            $provision->handle($user);
        });

        return back()->with('success', 'Pengguna ditambahkan');
    }

    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    {
        abort_if($user->isAdmin(), 403);

        $validated = $request->validated();
        $billingCycle = BillingCycle::from($validated['subscription_plan']);
        $expiresOn = CarbonImmutable::parse($validated['subscription_ends_at'])->toDateString();
        $isActive = (bool) $validated['is_active'];

        DB::transaction(function () use ($user, $validated, $billingCycle, $expiresOn, $isActive): void {
            $payload = [
                'name' => $validated['name'],
                'email' => $validated['email'],
                'is_active' => $isActive,
            ];

            if (! empty($validated['password'])) {
                $payload['password'] = $validated['password'];
            }

            $user->update($payload);

            if ($user->workspace) {
                $user->workspace->update([
                    'billing_cycle' => $billingCycle,
                    'expires_on' => $expiresOn,
                    'status' => $isActive ? WorkspaceStatus::Active : WorkspaceStatus::Suspended,
                ]);
            }
        });

        return back()->with('success', 'Pengguna diperbarui');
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

    public function toggleActive(User $user): RedirectResponse
    {
        abort_if($user->isAdmin(), 403);

        $nextActive = ! $user->is_active;

        DB::transaction(function () use ($user, $nextActive): void {
            $user->update(['is_active' => $nextActive]);

            if ($user->workspace) {
                $user->workspace->update([
                    'status' => $nextActive ? WorkspaceStatus::Active : WorkspaceStatus::Suspended,
                ]);
            }
        });

        return back()->with('success', $nextActive ? 'Pengguna diaktifkan' : 'Pengguna dinonaktifkan');
    }

    public function destroy(User $user): RedirectResponse
    {
        abort_if($user->isAdmin(), 403);

        DB::transaction(function () use ($user): void {
            if ($user->workspace) {
                $user->workspace->delete();
            }

            $user->delete();
        });

        return back()->with('success', 'Pengguna dihapus');
    }
}

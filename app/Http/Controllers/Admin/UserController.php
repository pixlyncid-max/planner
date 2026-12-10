<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Users\ProvisionUserDefaults;
use App\Enums\SubscriptionPlan;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreUserRequest;
use App\Http\Requests\Admin\UpdateUserRequest;
use App\Http\Resources\AdminUserResource;
use App\Models\User;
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
            ->where('role', UserRole::User->value)
            ->withCount(['accounts', 'contents'])
            ->orderByDesc('id');

        if ($search !== '') {
            $pattern = '%'.$search.'%';
            $query->where(function ($q) use ($pattern): void {
                $q->where('name', 'like', $pattern)
                    ->orWhere('email', 'like', $pattern);
            });
        }

        $users = $query->get();

        $allCustomers = User::query()->where('role', UserRole::User->value)->get();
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
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => $validated['password'],
                'role' => UserRole::User,
                'subscription_plan' => $validated['subscription_plan'],
                'subscription_ends_at' => CarbonImmutable::parse($validated['subscription_ends_at'])->endOfDay(),
                'is_active' => (bool) $validated['is_active'],
                'email_verified_at' => now(),
            ]);

            $provision->handle($user);
        });

        return back()->with('success', 'Pengguna ditambahkan');
    }

    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    {
        abort_if($user->isAdmin(), 403);

        $validated = $request->validated();

        $payload = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'subscription_plan' => $validated['subscription_plan'],
            'subscription_ends_at' => CarbonImmutable::parse($validated['subscription_ends_at'])->endOfDay(),
            'is_active' => (bool) $validated['is_active'],
        ];

        if (! empty($validated['password'])) {
            $payload['password'] = $validated['password'];
        }

        $user->update($payload);

        return back()->with('success', 'Pengguna diperbarui');
    }

    public function renew(Request $request, User $user): RedirectResponse
    {
        abort_if($user->isAdmin(), 403);

        $plan = SubscriptionPlan::tryFrom((string) $request->input('plan', ''))
            ?? $user->subscription_plan
            ?? SubscriptionPlan::Monthly;

        $baseDate = ($user->subscription_ends_at && $user->subscription_ends_at->isFuture())
            ? CarbonImmutable::instance($user->subscription_ends_at)
            : CarbonImmutable::now();

        $user->update([
            'subscription_plan' => $plan,
            'subscription_ends_at' => $baseDate->addMonths($plan->durationMonths())->endOfDay(),
            'is_active' => true,
        ]);

        return back()->with('success', 'Langganan diperpanjang');
    }

    public function toggleActive(User $user): RedirectResponse
    {
        abort_if($user->isAdmin(), 403);

        $nextActive = ! $user->is_active;
        $user->update(['is_active' => $nextActive]);

        return back()->with('success', $nextActive ? 'Pengguna diaktifkan' : 'Pengguna dinonaktifkan');
    }

    public function destroy(User $user): RedirectResponse
    {
        abort_if($user->isAdmin(), 403);

        $user->delete();

        return back()->with('success', 'Pengguna dihapus');
    }
}

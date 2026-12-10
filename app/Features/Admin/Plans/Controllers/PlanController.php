<?php

namespace App\Features\Admin\Plans\Controllers;

use App\Features\Admin\Plans\Actions\UpdatePlanAndPrices;
use App\Features\Admin\Plans\Requests\UpdatePlanRequest;
use App\Features\Admin\Plans\Resources\AdminPlanResource;
use App\Http\Controllers\Controller;
use App\Models\Plan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PlanController extends Controller
{
    public function index(Request $request): Response
    {
        $plans = Plan::query()
            ->with('prices')
            ->withCount('workspaces')
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Admin/Plans/Index', [
            'plans' => AdminPlanResource::collection($plans)->resolve($request),
        ]);
    }

    public function update(UpdatePlanRequest $request, Plan $plan, UpdatePlanAndPrices $action): RedirectResponse
    {
        $admin = $request->user();
        abort_if($admin === null, 403);

        $action->handle($plan, $admin, $request->validated());

        return back()->with('success', "Paket {$plan->name} diperbarui.");
    }
}

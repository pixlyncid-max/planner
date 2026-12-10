<?php

namespace App\Features\Admin\Coupons\Controllers;

use App\Enums\BillingCycle;
use App\Enums\CouponType;
use App\Enums\PaymentStatus;
use App\Features\Admin\Coupons\Actions\ApplyCoupon;
use App\Features\Admin\Coupons\Requests\ApplyCouponRequest;
use App\Features\Admin\Coupons\Requests\StoreCouponRequest;
use App\Features\Admin\Coupons\Requests\UpdateCouponRequest;
use App\Features\Admin\Coupons\Resources\CouponResource;
use App\Http\Controllers\Controller;
use App\Models\Coupon;
use App\Models\Plan;
use App\Models\PlanPrice;
use App\Models\Workspace;
use App\Support\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CouponController extends Controller
{
    public function index(Request $request): Response
    {
        $coupons = Coupon::query()
            ->with([
                'plan',
                'redemptions.workspace' => fn ($q) => $q->withTrashed(),
                'redemptions.payment',
            ])
            ->withCount([
                'redemptions as paid_redemptions_count' => fn ($q) => $q->where(function ($sub): void {
                    $sub->whereNull('payment_id')
                        ->orWhereHas('payment', fn ($pq) => $pq->where('status', PaymentStatus::Paid->value));
                }),
            ])
            ->orderByDesc('id')
            ->get();

        $plans = Plan::query()->orderBy('sort_order')->get(['id', 'name']);

        return Inertia::render('Admin/Coupons/Index', [
            'coupons' => CouponResource::collection($coupons)->resolve($request),
            'plans' => $plans->map(fn (Plan $p) => ['id' => $p->id, 'name' => $p->name])->all(),
            'types' => collect(CouponType::cases())->map(fn (CouponType $t) => [
                'value' => $t->value,
                'label' => $t->label(),
            ])->all(),
        ]);
    }

    public function store(StoreCouponRequest $request, ActivityLogger $activityLogger): RedirectResponse
    {
        $coupon = Coupon::create($request->validated());

        $activityLogger->log(
            workspaceId: null,
            actor: $request->user(),
            event: 'coupon.created',
            description: "Kupon {$coupon->code} dibuat",
            subjectType: 'coupon',
            subjectId: $coupon->id,
        );

        return back()->with('success', "Kupon {$coupon->code} ditambahkan.");
    }

    public function update(UpdateCouponRequest $request, Coupon $coupon, ActivityLogger $activityLogger): RedirectResponse
    {
        $coupon->update($request->validated());

        $activityLogger->log(
            workspaceId: null,
            actor: $request->user(),
            event: 'coupon.updated',
            description: "Kupon {$coupon->code} diperbarui",
            subjectType: 'coupon',
            subjectId: $coupon->id,
        );

        return back()->with('success', "Kupon {$coupon->code} diperbarui.");
    }

    public function destroy(Request $request, Coupon $coupon, ActivityLogger $activityLogger): RedirectResponse
    {
        $code = $coupon->code;
        if ($coupon->redemptions()->exists()) {
            $coupon->update(['is_active' => false]);

            return back()->with('success', "Kupon {$code} dinonaktifkan karena sudah memiliki riwayat pemakaian.");
        }

        $coupon->delete();

        $activityLogger->log(
            workspaceId: null,
            actor: $request->user(),
            event: 'coupon.deleted',
            description: "Kupon {$code} dihapus",
            subjectType: 'coupon',
            subjectId: $coupon->id,
        );

        return back()->with('success', "Kupon {$code} dihapus.");
    }

    public function apply(ApplyCouponRequest $request, ApplyCoupon $applyCoupon): JsonResponse
    {
        $validated = $request->validated();

        $workspace = Workspace::query()->findOrFail($validated['workspace_id']);
        $plan = Plan::query()->findOrFail($validated['plan_id']);
        $cycle = BillingCycle::from((string) $validated['billing_cycle']);
        $quantity = max(1, (int) $validated['quantity']);
        $extraPacks = $plan->can_add_members ? max(0, (int) ($validated['extra_member_packs'] ?? 0)) : 0;

        $planPrice = PlanPrice::query()
            ->where('plan_id', $plan->id)
            ->where('billing_cycle', $cycle->value)
            ->first();

        $subtotal = $planPrice
            ? ($planPrice->price * $quantity) + ($extraPacks * $planPrice->member_pack_price * $quantity)
            : 0;

        $result = $applyCoupon->handle(
            (string) $validated['coupon_code'],
            $workspace,
            $plan,
            $cycle,
            $subtotal,
        );

        return response()->json([
            'couponId' => $result['coupon']->id,
            'code' => $result['coupon']->code,
            'type' => $result['coupon']->type->value,
            'discountAmount' => $result['discount_amount'],
            'freeDays' => $result['free_days'],
        ]);
    }
}

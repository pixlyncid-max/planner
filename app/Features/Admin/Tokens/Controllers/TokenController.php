<?php

namespace App\Features\Admin\Tokens\Controllers;

use App\Enums\PaymentMethod;
use App\Enums\RegistrationTokenStatus;
use App\Features\Admin\Plans\Resources\AdminPlanResource;
use App\Features\Admin\Tokens\Actions\GenerateTokens;
use App\Features\Admin\Tokens\Actions\RevokeToken;
use App\Features\Admin\Tokens\Requests\RevokeTokenRequest;
use App\Features\Admin\Tokens\Requests\StoreTokensRequest;
use App\Features\Admin\Tokens\Resources\RegistrationTokenResource;
use App\Http\Controllers\Controller;
use App\Models\Plan;
use App\Models\RegistrationToken;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class TokenController extends Controller
{
    public function index(Request $request): Response
    {
        $statusFilter = trim((string) $request->query('status', ''));
        $search = trim((string) $request->query('q', ''));
        $today = now()->toDateString();

        $query = RegistrationToken::query()
            ->with(['plan', 'redeemedByUser', 'payment'])
            ->orderByDesc('id');

        if ($statusFilter === 'available') {
            $query->where('status', RegistrationTokenStatus::Available->value)
                ->where(fn ($q) => $q->whereNull('valid_until')->orWhere('valid_until', '>=', $today));
        } elseif ($statusFilter === 'expired') {
            $query->where('status', RegistrationTokenStatus::Available->value)
                ->where('valid_until', '<', $today);
        } elseif (in_array($statusFilter, [RegistrationTokenStatus::Redeemed->value, RegistrationTokenStatus::Revoked->value], true)) {
            $query->where('status', $statusFilter);
        }

        if ($search !== '') {
            $pattern = '%'.$search.'%';
            $query->where(function ($q) use ($pattern): void {
                $q->where('code', 'like', $pattern)
                    ->orWhere('label', 'like', $pattern);
            });
        }

        $tokens = $query->limit(200)->get();

        $summaryRow = RegistrationToken::query()
            ->selectRaw("
                SUM(CASE WHEN status = 'available' AND (valid_until IS NULL OR valid_until >= ?) THEN 1 ELSE 0 END) AS available_count,
                SUM(CASE WHEN status = 'available' AND valid_until < ? THEN 1 ELSE 0 END) AS expired_count,
                SUM(CASE WHEN status = 'redeemed' THEN 1 ELSE 0 END) AS redeemed_count,
                SUM(CASE WHEN status = 'revoked' THEN 1 ELSE 0 END) AS revoked_count
            ", [$today, $today])
            ->first();

        $createdBatchRef = $request->session()->get('generated_batch_ref');
        $createdTokens = [];
        if (is_string($createdBatchRef) && $createdBatchRef !== '') {
            $createdTokens = RegistrationTokenResource::collection(
                RegistrationToken::query()
                    ->with(['plan', 'redeemedByUser'])
                    ->where('batch_ref', $createdBatchRef)
                    ->orderBy('id')
                    ->get(),
            )->resolve($request);
        }

        $plans = Plan::query()->where('is_active', true)->with('prices')->orderBy('sort_order')->get();

        return Inertia::render('Admin/Tokens/Index', [
            'tokens' => RegistrationTokenResource::collection($tokens)->resolve($request),
            'filters' => [
                'status' => $statusFilter,
                'q' => $search,
            ],
            'stats' => [
                'available' => (int) ($summaryRow->available_count ?? 0),
                'expired' => (int) ($summaryRow->expired_count ?? 0),
                'redeemed' => (int) ($summaryRow->redeemed_count ?? 0),
                'revoked' => (int) ($summaryRow->revoked_count ?? 0),
            ],
            'plans' => AdminPlanResource::collection($plans)->resolve($request),
            'methods' => collect(PaymentMethod::cases())->map(fn (PaymentMethod $m) => [
                'value' => $m->value,
                'label' => $m->label(),
            ])->all(),
            'createdBatch' => is_string($createdBatchRef) && $createdTokens !== [] ? [
                'batchRef' => $createdBatchRef,
                'tokens' => $createdTokens,
            ] : null,
        ]);
    }

    public function store(StoreTokensRequest $request, GenerateTokens $action): RedirectResponse
    {
        $admin = $request->user();
        abort_if($admin === null, 403);

        $result = $action->handle($admin, $request->validated());
        $count = $result['tokens']->count();

        return back()
            ->with('generated_batch_ref', $result['batch_ref'])
            ->with('success', "{$count} token dibuat");
    }

    public function revoke(
        RevokeTokenRequest $request,
        RegistrationToken $token,
        RevokeToken $action,
    ): RedirectResponse {
        $admin = $request->user();
        abort_if($admin === null, 403);

        $action->handle(
            $token,
            $admin,
            (string) $request->validated('reason'),
            (bool) $request->validated('void_payment', false),
        );

        return back()->with('success', 'Token dicabut.');
    }

    public function exportBatch(string $batchRef): HttpResponse
    {
        $tokens = RegistrationToken::query()
            ->with('plan')
            ->where('batch_ref', $batchRef)
            ->orderBy('id')
            ->get();

        abort_if($tokens->isEmpty(), 404);

        $lines = ['Kode,Paket,Siklus,Bulan,Label,Berlaku s.d.,Status'];
        foreach ($tokens as $t) {
            $statusLabel = $t->isExpired() ? 'Kedaluwarsa' : $t->status->label();
            $fields = [
                $t->code,
                $t->plan?->name ?? 'Starter',
                $t->billing_cycle->label(),
                (string) $t->months,
                (string) ($t->label ?? ''),
                (string) ($t->valid_until?->toDateString() ?? ''),
                $statusLabel,
            ];
            $escaped = array_map(fn (string $v) => '"'.str_replace('"', '""', $v).'"', $fields);
            $lines[] = implode(',', $escaped);
        }

        $csv = "\xEF\xBB\xBF".implode("\r\n", $lines);

        return response($csv, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"tokens-{$batchRef}.csv\"",
        ]);
    }
}

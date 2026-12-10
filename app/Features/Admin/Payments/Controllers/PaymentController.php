<?php

namespace App\Features\Admin\Payments\Controllers;

use App\Enums\PaymentMethod;
use App\Features\Admin\Payments\Actions\RecordPayment;
use App\Features\Admin\Payments\Actions\VoidPayment;
use App\Features\Admin\Payments\Requests\RecordPaymentRequest;
use App\Features\Admin\Payments\Requests\VoidPaymentRequest;
use App\Features\Admin\Payments\Resources\PaymentResource;
use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\Workspace;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class PaymentController extends Controller
{
    public function index(Request $request): Response
    {
        $month = trim((string) $request->query('bulan', ''));
        $workspaceId = $request->query('pelanggan') ? (int) $request->query('pelanggan') : null;
        $method = trim((string) $request->query('metode', ''));

        $query = Payment::query()
            ->with([
                'workspace' => fn ($q) => $q->withTrashed(),
                'plan',
                'recorder',
                'subscriptionPeriod',
            ])
            ->orderByDesc('paid_at')
            ->orderByDesc('id');

        if ($month !== '' && preg_match('/^\d{4}-\d{2}$/', $month)) {
            $start = CarbonImmutable::parse($month.'-01')->startOfMonth();
            $end = $start->endOfMonth();
            $query->whereBetween('paid_at', [$start, $end]);
        }

        if ($workspaceId) {
            $query->where('workspace_id', $workspaceId);
        }

        if ($method !== '' && PaymentMethod::tryFrom($method) !== null) {
            $query->where('method', $method);
        }

        $payments = $query->paginate(25)->withQueryString();

        $workspaces = Workspace::query()
            ->withTrashed()
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (Workspace $w) => ['id' => $w->id, 'name' => $w->name]);

        return Inertia::render('Admin/Payments/Index', [
            'payments' => PaymentResource::collection($payments->items())->resolve($request),
            'pagination' => [
                'currentPage' => $payments->currentPage(),
                'lastPage' => $payments->lastPage(),
                'total' => $payments->total(),
            ],
            'filters' => [
                'bulan' => $month,
                'pelanggan' => $workspaceId ? (string) $workspaceId : '',
                'metode' => $method,
            ],
            'workspaces' => $workspaces,
            'methods' => collect(PaymentMethod::cases())->map(fn (PaymentMethod $m) => [
                'value' => $m->value,
                'label' => $m->label(),
            ])->all(),
        ]);
    }

    public function store(RecordPaymentRequest $request, Workspace $workspace, RecordPayment $recordPayment): RedirectResponse
    {
        $admin = $request->user();
        abort_if($admin === null, 403);

        $validated = $request->validated();
        $validated['proof'] = $request->file('proof');

        $recordPayment->handle($workspace, $admin, $validated);

        return back()->with('success', 'Pembayaran dicatat dan masa aktif diperpanjang.');
    }

    public function void(VoidPaymentRequest $request, Payment $payment, VoidPayment $voidPayment): RedirectResponse
    {
        $admin = $request->user();
        abort_if($admin === null, 403);

        $voidPayment->handle($payment, $admin, (string) $request->validated('reason'));

        return back()->with('success', 'Pembayaran dibatalkan dan masa aktif dihitung ulang.');
    }

    public function proof(Payment $payment): BinaryFileResponse
    {
        abort_if(! $payment->proof_path || ! Storage::disk('local')->exists($payment->proof_path), 404);

        return response()->file(Storage::disk('local')->path($payment->proof_path));
    }
}

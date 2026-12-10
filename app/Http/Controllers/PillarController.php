<?php

namespace App\Http\Controllers;

use App\Enums\ContentStatus;
use App\Http\Requests\StorePillarRequest;
use App\Models\Account;
use App\Models\Content;
use App\Models\Pillar;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PillarController extends Controller
{
    public function index(Request $request): Response
    {
        $userId = $request->user()->id;
        $rawAccountId = $request->query('akun');
        $activeAccountId = null;

        if (is_numeric($rawAccountId)) {
            $candidateId = (int) $rawAccountId;
            if (Account::query()->forUser($userId)->active()->whereKey($candidateId)->exists()) {
                $activeAccountId = $candidateId;
            }
        }

        $rawMonth = $request->query('bulan');
        $activeMonth = (is_string($rawMonth) && preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $rawMonth) === 1)
            ? $rawMonth
            : now()->format('Y-m');

        $monthDate = CarbonImmutable::createFromFormat('Y-m', $activeMonth)->startOfMonth();

        $grouped = Content::query()
            ->forUser($userId)
            ->whereHas('account', fn (Builder $q) => $q->active())
            ->forAccount($activeAccountId)
            ->inMonth($monthDate)
            ->selectRaw('pillar_id, status, COUNT(*) as total')
            ->groupBy('pillar_id', 'status')
            ->get();

        $countsByPillar = [];
        foreach ($grouped as $row) {
            $key = $row->pillar_id === null ? 'none' : (string) $row->pillar_id;
            if (! isset($countsByPillar[$key])) {
                $countsByPillar[$key] = [];
            }
            $statusValue = $row->status instanceof ContentStatus
                ? $row->status->value
                : (string) $row->status;
            $countsByPillar[$key][$statusValue] = (int) $row->total;
        }

        $grandTotal = 0;
        foreach ($countsByPillar as $statusMap) {
            $grandTotal += array_sum($statusMap);
        }

        $pillars = Pillar::query()
            ->forUser($userId)
            ->active()
            ->orderBy('name')
            ->get(['id', 'name', 'color']);

        $rows = [];
        foreach ($pillars as $pillar) {
            $statusMap = $countsByPillar[(string) $pillar->id] ?? [];
            $rows[] = $this->buildRow($pillar->id, $pillar->name, $pillar->color, $statusMap, $grandTotal);
        }

        if (isset($countsByPillar['none'])) {
            $rows[] = $this->buildRow(null, 'Tanpa pilar', 'var(--text-muted)', $countsByPillar['none'], $grandTotal);
        }

        return Inertia::render('Pillars/Index', [
            'activeMonth' => $activeMonth,
            'activeAccountId' => $activeAccountId,
            'rows' => $rows,
            'grandTotal' => $grandTotal,
        ]);
    }

    public function store(StorePillarRequest $request): RedirectResponse
    {
        Pillar::create([
            ...$request->validated(),
            'user_id' => $request->user()->id,
        ]);

        return back()->with('success', 'Pilar ditambahkan');
    }

    /**
     * @param  array<string, int>  $statusMap
     * @return array<string, mixed>
     */
    private function buildRow(?int $id, string $name, string $color, array $statusMap, int $grandTotal): array
    {
        $total = array_sum($statusMap);
        $percentage = $grandTotal > 0 ? (int) round(($total / $grandTotal) * 100) : 0;

        $byStatus = [];
        foreach (ContentStatus::cases() as $status) {
            $byStatus[$status->value] = $statusMap[$status->value] ?? 0;
        }

        return [
            'id' => $id,
            'name' => $name,
            'color' => $color,
            'total' => $total,
            'percentage' => $percentage,
            'byStatus' => $byStatus,
        ];
    }
}

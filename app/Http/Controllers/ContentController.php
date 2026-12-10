<?php

namespace App\Http\Controllers;

use App\Actions\Contents\ApplyChecklistTemplate;
use App\Actions\Contents\MoveContentToStatus;
use App\Enums\ContentStatus;
use App\Http\Requests\MoveContentRequest;
use App\Http\Requests\RescheduleContentRequest;
use App\Http\Requests\StoreContentRequest;
use App\Http\Requests\UpdateContentRequest;
use App\Http\Resources\ContentResource;
use App\Models\Account;
use App\Models\Content;
use App\Models\Pillar;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ContentController extends Controller
{
    public function index(Request $request): Response
    {
        $userId = $request->user()->id;
        $activeAccountId = $this->resolveActiveAccountId($userId, $request->query('akun'));
        $activeStatus = ContentStatus::tryFrom((string) $request->query('status', ''));
        $search = trim((string) $request->query('q', ''));
        $sort = $this->resolveSort($request->query('sort'));
        $direction = $request->query('dir') === 'desc' ? 'desc' : 'asc';

        $baseQuery = Content::query()
            ->forUser($userId)
            ->whereHas('account', fn (Builder $q) => $q->active())
            ->forAccount($activeAccountId);

        $statusCounts = (clone $baseQuery)
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $statusSummaries = array_map(fn (ContentStatus $status) => [
            'status' => $status->value,
            'label' => $status->label(),
            'count' => (int) ($statusCounts[$status->value] ?? 0),
        ], ContentStatus::cases());

        $view = $this->resolveView($request->query('tampilan'));
        $rawMonth = $request->query('bulan');
        $hasExplicitMonth = is_string($rawMonth) && preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $rawMonth) === 1;
        $activeMonth = $hasExplicitMonth ? $rawMonth : now()->format('Y-m');
        $activePillar = $this->resolveActivePillar($userId, $request->query('pilar'));

        $contentsQuery = (clone $baseQuery)
            ->with(['account', 'pillar', 'checklistItems'])
            ->withCount([
                'checklistItems as checklist_total',
                'checklistItems as checklist_done' => fn (Builder $q) => $q->where('is_done', true),
            ])
            ->search($search);

        if ($activeStatus !== null) {
            $contentsQuery->where('status', $activeStatus->value);
        }

        if ($activePillar !== null) {
            if ($activePillar['id'] === 'none') {
                $contentsQuery->whereNull('pillar_id');
            } else {
                $contentsQuery->where('pillar_id', $activePillar['id']);
            }
        }

        $unscheduledContents = [];

        if ($view === 'calendar') {
            $monthStart = CarbonImmutable::createFromFormat('Y-m', $activeMonth)->startOfMonth();
            $gridStart = $monthStart->startOfWeek(CarbonInterface::MONDAY)->startOfDay();
            $gridEnd = $monthStart->endOfMonth()->endOfWeek(CarbonInterface::SUNDAY)->endOfDay();

            $unscheduledQuery = (clone $contentsQuery)
                ->whereNull('publish_at')
                ->orderBy('id', 'asc');
            $unscheduledContents = ContentResource::collection($unscheduledQuery->get())->resolve($request);

            $contentsQuery->whereBetween('publish_at', [$gridStart, $gridEnd])
                ->orderBy('publish_at', 'asc')
                ->orderBy('id', 'asc');
        } else {
            if ($hasExplicitMonth) {
                $contentsQuery->inMonth(CarbonImmutable::createFromFormat('Y-m', $activeMonth)->startOfMonth());
            }
            $this->applySorting($contentsQuery, $sort, $direction);
        }

        return Inertia::render('Planner/Index', [
            'activeAccountId' => $activeAccountId,
            'activeStatus' => $activeStatus?->value,
            'activePillar' => $activePillar,
            'activeMonth' => $activeMonth,
            'activeMonthFilter' => $hasExplicitMonth && $view !== 'calendar' ? $activeMonth : null,
            'contents' => ContentResource::collection($contentsQuery->get())->resolve($request),
            'unscheduledContents' => $unscheduledContents,
            'statusSummaries' => $statusSummaries,
            'pillars' => Pillar::query()
                ->forUser($userId)
                ->active()
                ->orderBy('name')
                ->get(['id', 'name', 'color']),
            'filters' => [
                'view' => $view,
                'q' => $search,
                'sort' => $sort,
                'dir' => $direction,
            ],
        ]);
    }

    public function store(
        StoreContentRequest $request,
        ApplyChecklistTemplate $applyTemplate,
    ): RedirectResponse {
        $validated = $request->validated();
        $userId = $request->user()->id;

        DB::transaction(function () use ($validated, $userId, $applyTemplate): void {
            $nextPosition = ((int) Content::query()
                ->forUser($userId)
                ->where('status', $validated['status'])
                ->max('board_position')) + 1;

            $content = Content::create([
                ...$validated,
                'user_id' => $userId,
                'board_position' => $nextPosition,
            ]);

            $applyTemplate->handle($content);
        });

        return back()->with('success', 'Konten disimpan');
    }

    public function update(
        UpdateContentRequest $request,
        Content $content,
        MoveContentToStatus $moveAction,
    ): RedirectResponse {
        abort_if($content->user_id !== $request->user()->id, 403);

        $validated = $request->validated();
        $previousStatus = $content->status;
        $targetStatus = ContentStatus::from($validated['status']);

        $content->fill($validated);
        $moveAction->validateTransition($content, $targetStatus, $previousStatus);

        DB::transaction(function () use ($content, $previousStatus, $targetStatus): void {
            if ($targetStatus !== $previousStatus) {
                Content::query()
                    ->forUser($content->user_id)
                    ->where('status', $previousStatus->value)
                    ->where('board_position', '>', $content->board_position)
                    ->decrement('board_position');

                $content->board_position = ((int) Content::query()
                    ->forUser($content->user_id)
                    ->where('status', $targetStatus->value)
                    ->max('board_position')) + 1;
            }

            $content->save();
        });

        return back()->with('success', 'Konten disimpan');
    }

    public function move(
        MoveContentRequest $request,
        Content $content,
        MoveContentToStatus $moveAction,
    ): RedirectResponse {
        abort_if($content->user_id !== $request->user()->id, 403);

        $validated = $request->validated();
        $targetStatus = ContentStatus::from($validated['status']);

        $moveAction->handle($content, $targetStatus, (int) $validated['board_position']);

        return back();
    }

    public function reschedule(RescheduleContentRequest $request, Content $content): RedirectResponse
    {
        abort_if($content->user_id !== $request->user()->id, 403);

        $newDate = CarbonImmutable::parse($request->validated('publish_at'));

        if ($content->publish_at !== null) {
            $newDate = $newDate->setTime(
                $content->publish_at->hour,
                $content->publish_at->minute,
                $content->publish_at->second,
            );
        } else {
            $newDate = $newDate->startOfDay();
        }

        $content->publish_at = $newDate;
        $content->save();

        return back();
    }

    public function destroy(Content $content): RedirectResponse
    {
        abort_if($content->user_id !== request()->user()->id, 403);

        $content->delete();

        return back()->with('success', 'Konten dihapus');
    }

    public function duplicate(Content $content): RedirectResponse
    {
        abort_if($content->user_id !== request()->user()->id, 403);

        $nextPosition = ((int) Content::query()
            ->forUser($content->user_id)
            ->where('status', $content->status->value)
            ->max('board_position')) + 1;

        $copy = $content->replicate(['board_position']);
        $copy->title = Str::limit($content->title, 150, '').' (Salinan)';
        $copy->board_position = $nextPosition;
        $copy->save();

        return back()->with('success', 'Konten diduplikat');
    }

    private function resolveActiveAccountId(int $userId, mixed $rawAccountId): ?int
    {
        if (! is_numeric($rawAccountId)) {
            return null;
        }

        $candidateId = (int) $rawAccountId;

        return Account::query()->forUser($userId)->active()->whereKey($candidateId)->exists()
            ? $candidateId
            : null;
    }

    private function resolveActivePillar(int $userId, mixed $rawPillar): ?array
    {
        if ($rawPillar === 'none') {
            return ['id' => 'none', 'name' => 'Tanpa pilar', 'color' => 'var(--text-muted)'];
        }

        if (! is_numeric($rawPillar)) {
            return null;
        }

        $pillar = Pillar::query()->forUser($userId)->active()->find((int) $rawPillar);

        return $pillar
            ? ['id' => $pillar->id, 'name' => $pillar->name, 'color' => $pillar->color]
            : null;
    }

    private function resolveView(mixed $value): string
    {
        return match ($value) {
            'papan', 'board' => 'board',
            'kalender', 'calendar' => 'calendar',
            default => 'table',
        };
    }

    private function resolveSort(mixed $value): string
    {
        return in_array($value, ['title', 'account', 'format', 'status', 'publish_at', 'pillar'], true)
            ? (string) $value
            : 'publish_at';
    }

    /**
     * @param  Builder<Content>  $query
     */
    private function applySorting(Builder $query, string $sort, string $direction): void
    {
        if ($sort === 'publish_at' && $direction === 'asc') {
            $query->orderedForTable();

            return;
        }

        if ($sort === 'publish_at') {
            $query->orderByRaw('publish_at IS NULL ASC')
                ->orderBy('publish_at', 'desc')
                ->orderBy('id', 'asc');

            return;
        }

        if ($sort === 'account') {
            $query->orderBy(
                Account::select('name')
                    ->whereColumn('accounts.id', 'contents.account_id')
                    ->limit(1),
                $direction,
            )->orderBy('id', 'asc');

            return;
        }

        if ($sort === 'pillar') {
            $query->orderBy(
                Pillar::select('name')
                    ->whereColumn('pillars.id', 'contents.pillar_id')
                    ->limit(1),
                $direction,
            )->orderBy('id', 'asc');

            return;
        }

        $query->orderBy($sort, $direction)->orderBy('id', 'asc');
    }
}

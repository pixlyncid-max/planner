<?php

namespace App\Features\Contents\Controllers;

use App\Enums\ContentStatus;
use App\Enums\ContentType;
use App\Features\Contents\Actions\CreateContent;
use App\Features\Contents\Actions\DeleteContent;
use App\Features\Contents\Actions\DuplicateContent;
use App\Features\Contents\Actions\MoveContentToStatus;
use App\Features\Contents\Actions\RestoreContent;
use App\Features\Contents\Actions\UpdateContent;
use App\Features\Contents\Requests\MoveContentRequest;
use App\Features\Contents\Requests\StoreContentRequest;
use App\Features\Contents\Requests\UpdateContentRequest;
use App\Features\Contents\Resources\ContentResource;
use App\Http\Controllers\Controller;
use App\Http\Requests\RescheduleContentRequest;
use App\Models\Account;
use App\Models\Content;
use App\Models\Pillar;
use App\Support\PlanLimits;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ContentController extends Controller
{
    public function index(Request $request, PlanLimits $planLimits): Response
    {
        $activeAccountId = $this->resolveActiveAccountId($request->query('akun'));
        $activeStatus = ContentStatus::tryFrom((string) $request->query('status', ''));
        $activeType = ContentType::tryFrom((string) $request->query('tipe', ''));
        $search = trim((string) $request->query('q', ''));
        $sort = $this->resolveSort($request->query('sort'));
        $direction = $request->query('dir') === 'desc' ? 'desc' : 'asc';

        $baseQuery = Content::query()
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
        $activePillar = $this->resolveActivePillar($request->query('pilar'));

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

        if ($activeType !== null) {
            $contentsQuery->where(function (Builder $q) use ($activeType): void {
                $q->where('content_type', $activeType->value)
                    ->orWhere(function (Builder $fallback) use ($activeType): void {
                        $fallback->whereNull('content_type')->where('format', $activeType->value);
                    });
            });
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

        $workspace = $request->user()->workspace()->with('plan')->first();

        return Inertia::render('Planner/Index', [
            'activeAccountId' => $activeAccountId,
            'activeStatus' => $activeStatus?->value,
            'activeType' => $activeType?->value,
            'activePillar' => $activePillar,
            'activeMonth' => $activeMonth,
            'activeMonthFilter' => $hasExplicitMonth && $view !== 'calendar' ? $activeMonth : null,
            'contents' => ContentResource::collection($contentsQuery->get())->resolve($request),
            'unscheduledContents' => $unscheduledContents,
            'statusSummaries' => $statusSummaries,
            'pillars' => Pillar::query()
                ->active()
                ->orderBy('name')
                ->get(['id', 'name', 'color']),
            'canAddContent' => $workspace ? $planLimits->canAddContent($workspace) : false,
            'contentLimitMessage' => $workspace ? $planLimits->contentLimitMessage($workspace) : '',
            'filters' => [
                'view' => $view,
                'q' => $search,
                'sort' => $sort,
                'dir' => $direction,
            ],
        ]);
    }

    public function store(StoreContentRequest $request, CreateContent $action): RedirectResponse
    {
        $this->authorize('create', Content::class);

        $action->handle($request->user(), $request->validated());

        return back()->with('success', 'Konten disimpan');
    }

    public function update(UpdateContentRequest $request, Content $content, UpdateContent $action): RedirectResponse
    {
        $this->authorize('update', $content);

        $action->handle($request->user(), $content, $request->validated());

        return back()->with('success', 'Konten disimpan');
    }

    public function move(
        MoveContentRequest $request,
        Content $content,
        MoveContentToStatus $moveAction,
    ): RedirectResponse {
        $this->authorize('update', $content);

        $validated = $request->validated();
        $targetStatus = ContentStatus::from($validated['status']);

        $moveAction->handle($content, $targetStatus, (int) $validated['board_position']);

        return back();
    }

    public function reschedule(RescheduleContentRequest $request, Content $content): RedirectResponse
    {
        $this->authorize('update', $content);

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
        $content->publish_date = $newDate->toDateString();
        $content->publish_time = $newDate->format('H:i:s');
        $content->save();

        return back();
    }

    public function destroy(Content $content, DeleteContent $action): RedirectResponse
    {
        $this->authorize('delete', $content);

        $id = $content->id;
        $action->handle($content);

        return back()
            ->with('success', 'Konten dihapus')
            ->with('deleted_content_id', $id);
    }

    public function restore(int $contentId, RestoreContent $action): RedirectResponse
    {
        $content = Content::query()->withTrashed()->findOrFail($contentId);
        $this->authorize('delete', $content);

        $action->handle($content);

        return back()->with('success', 'Konten dipulihkan');
    }

    public function duplicate(Request $request, Content $content, DuplicateContent $action): RedirectResponse
    {
        $this->authorize('create', Content::class);
        $this->authorize('view', $content);

        $action->handle($request->user(), $content);

        return back()->with('success', 'Konten diduplikat');
    }

    private function resolveActiveAccountId(mixed $rawAccountId): ?int
    {
        if (! is_numeric($rawAccountId)) {
            return null;
        }

        $candidateId = (int) $rawAccountId;

        return Account::query()->active()->whereKey($candidateId)->exists()
            ? $candidateId
            : null;
    }

    /**
     * @return array{id: int|string, name: string, color: string}|null
     */
    private function resolveActivePillar(mixed $rawPillar): ?array
    {
        if ($rawPillar === 'none') {
            return ['id' => 'none', 'name' => 'Tanpa pilar', 'color' => 'var(--text-muted)'];
        }

        if (! is_numeric($rawPillar)) {
            return null;
        }

        $pillar = Pillar::query()->active()->find((int) $rawPillar);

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
        return match ($value) {
            'title', 'account', 'format', 'status', 'pillar' => $value,
            default => 'publish_at',
        };
    }

    /**
     * @param  Builder<Content>  $query
     */
    private function applySorting(Builder $query, string $sort, string $direction): void
    {
        if ($sort === 'publish_at') {
            $query->orderedForTable($direction);

            return;
        }

        match ($sort) {
            'title' => $query->orderBy('title', $direction),
            'format' => $query->orderBy('format', $direction),
            'status' => $query->orderBy('status', $direction),
            'account' => $query->orderBy(
                Account::select('name')->whereColumn('accounts.id', 'contents.account_id')->limit(1),
                $direction,
            ),
            'pillar' => $query->orderBy(
                Pillar::select('name')->whereColumn('pillars.id', 'contents.pillar_id')->limit(1),
                $direction,
            ),
            default => $query->orderedForTable(),
        };

        $query->orderBy('id', 'asc');
    }
}

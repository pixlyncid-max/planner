<?php

namespace App\Features\Pillars\Controllers;

use App\Features\Pillars\Actions\ArchivePillar;
use App\Features\Pillars\Actions\CreatePillar;
use App\Features\Pillars\Actions\UpdatePillar;
use App\Features\Pillars\Requests\StorePillarRequest;
use App\Features\Pillars\Requests\UpdatePillarRequest;
use App\Http\Controllers\Controller;
use App\Models\Pillar;
use App\Support\Palette;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PillarController extends Controller
{
    public function index(): Response
    {
        $pillars = Pillar::query()
            ->active()
            ->withCount('contents')
            ->orderBy('name')
            ->get()
            ->map(fn (Pillar $pillar) => [
                'id' => $pillar->id,
                'name' => $pillar->name,
                'color' => $pillar->color,
                'contentCount' => (int) ($pillar->contents_count ?? 0),
            ])
            ->values();

        return Inertia::render('Pillars/Manage', [
            'pillars' => $pillars,
            'palette' => Palette::ACCOUNT_COLORS,
        ]);
    }

    public function store(StorePillarRequest $request, CreatePillar $action): RedirectResponse
    {
        $this->authorize('create', Pillar::class);

        $action->handle($request->user(), $request->validated());

        return back()->with('success', 'Pilar ditambahkan');
    }

    public function update(UpdatePillarRequest $request, Pillar $pillar, UpdatePillar $action): RedirectResponse
    {
        $this->authorize('update', $pillar);

        $action->handle($pillar, $request->validated());

        return back()->with('success', 'Pilar diperbarui');
    }

    public function archive(Pillar $pillar, ArchivePillar $action): RedirectResponse
    {
        $this->authorize('delete', $pillar);

        $action->handle($pillar);

        return back()->with('success', 'Pilar diarsipkan');
    }
}

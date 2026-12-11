<?php

namespace App\Features\ChecklistTemplates\Controllers;

use App\Enums\ContentType;
use App\Features\ChecklistTemplates\Actions\ArchiveChecklistTemplate;
use App\Features\ChecklistTemplates\Actions\DuplicateChecklistTemplate;
use App\Features\ChecklistTemplates\Actions\SaveChecklistTemplate;
use App\Features\ChecklistTemplates\Requests\SaveChecklistTemplateRequest;
use App\Features\ChecklistTemplates\Resources\ChecklistTemplateResource;
use App\Http\Controllers\Controller;
use App\Models\ChecklistTemplate;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ChecklistTemplateController extends Controller
{
    public function index(Request $request): Response
    {
        $templates = ChecklistTemplate::query()
            ->active()
            ->with('items')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $contentTypes = array_map(fn (ContentType $type) => [
            'value' => $type->value,
            'label' => $type->label(),
        ], ContentType::cases());

        return Inertia::render('ChecklistTemplates/Index', [
            'templates' => ChecklistTemplateResource::collection($templates)->resolve($request),
            'contentTypes' => $contentTypes,
        ]);
    }

    public function store(SaveChecklistTemplateRequest $request, SaveChecklistTemplate $action): RedirectResponse
    {
        $this->authorize('create', ChecklistTemplate::class);

        $action->handle($request->user(), $request->validated());

        return back()->with('success', 'Template checklist ditambahkan.');
    }

    public function update(
        SaveChecklistTemplateRequest $request,
        ChecklistTemplate $template,
        SaveChecklistTemplate $action,
    ): RedirectResponse {
        $this->authorize('update', $template);

        $action->handle($request->user(), $request->validated(), $template);

        return back()->with('success', 'Template checklist diperbarui.');
    }

    public function duplicate(ChecklistTemplate $template, DuplicateChecklistTemplate $action): RedirectResponse
    {
        $this->authorize('create', ChecklistTemplate::class);

        $action->handle($template);

        return back()->with('success', 'Template checklist diduplikasi.');
    }

    public function archive(ChecklistTemplate $template, ArchiveChecklistTemplate $action): RedirectResponse
    {
        $this->authorize('delete', $template);

        $action->handle($template);

        return back()->with('success', 'Template checklist diarsipkan.');
    }
}

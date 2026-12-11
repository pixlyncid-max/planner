<?php

namespace App\Http\Controllers;

use App\Http\Requests\ReorderChecklistTemplatesRequest;
use App\Http\Requests\StoreChecklistTemplateRequest;
use App\Http\Requests\UpdateChecklistTemplateRequest;
use App\Models\ChecklistTemplate;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class ChecklistTemplateController extends Controller
{
    public function store(StoreChecklistTemplateRequest $request): RedirectResponse
    {
        $this->authorize('create', ChecklistTemplate::class);

        $validated = $request->validated();
        $nextOrder = ((int) ChecklistTemplate::query()->max('sort_order')) + 1;

        ChecklistTemplate::create([
            'name' => $validated['name'] ?? $validated['label'],
            'description' => $validated['description'] ?? null,
            'content_type' => $validated['content_type'] ?? $validated['format'] ?? null,
            'sort_order' => $nextOrder,
        ]);

        return back()->with('success', 'Template ditambahkan');
    }

    public function update(
        UpdateChecklistTemplateRequest $request,
        ChecklistTemplate $checklistTemplate,
    ): RedirectResponse {
        $this->authorize('update', $checklistTemplate);

        $validated = $request->validated();
        $checklistTemplate->update(array_filter([
            'name' => $validated['name'] ?? $validated['label'] ?? null,
            'description' => $validated['description'] ?? null,
            'content_type' => $validated['content_type'] ?? $validated['format'] ?? null,
        ], fn ($v) => $v !== null));

        return back()->with('success', 'Template diperbarui');
    }

    public function destroy(ChecklistTemplate $checklistTemplate): RedirectResponse
    {
        $this->authorize('delete', $checklistTemplate);

        $checklistTemplate->delete();

        return back()->with('success', 'Template dihapus');
    }

    public function reorder(ReorderChecklistTemplatesRequest $request): RedirectResponse
    {
        $this->authorize('create', ChecklistTemplate::class);

        $validated = $request->validated();

        DB::transaction(function () use ($validated): void {
            foreach ($validated['ids'] as $index => $id) {
                ChecklistTemplate::query()
                    ->whereKey($id)
                    ->update(['sort_order' => $index + 1]);
            }
        });

        return back();
    }
}

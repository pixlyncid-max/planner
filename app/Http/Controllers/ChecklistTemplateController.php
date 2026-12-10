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
        $validated = $request->validated();
        $nextOrder = ((int) ChecklistTemplate::query()
            ->where('format', $validated['format'])
            ->max('sort_order')) + 1;

        ChecklistTemplate::create([
            'format' => $validated['format'],
            'label' => $validated['label'],
            'sort_order' => $nextOrder,
        ]);

        return back()->with('success', 'Template ditambahkan');
    }

    public function update(
        UpdateChecklistTemplateRequest $request,
        ChecklistTemplate $checklistTemplate,
    ): RedirectResponse {
        $checklistTemplate->update($request->validated());

        return back()->with('success', 'Template diperbarui');
    }

    public function destroy(ChecklistTemplate $checklistTemplate): RedirectResponse
    {
        $checklistTemplate->delete();

        return back()->with('success', 'Template dihapus');
    }

    public function reorder(ReorderChecklistTemplatesRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated): void {
            foreach ($validated['ids'] as $index => $id) {
                ChecklistTemplate::query()
                    ->where('format', $validated['format'])
                    ->whereKey($id)
                    ->update(['sort_order' => $index + 1]);
            }
        });

        return back();
    }
}

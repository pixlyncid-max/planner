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
        $userId = $request->user()->id;
        $nextOrder = ((int) ChecklistTemplate::query()
            ->forUser($userId)
            ->where('format', $validated['format'])
            ->max('sort_order')) + 1;

        ChecklistTemplate::create([
            'user_id' => $userId,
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
        abort_if($checklistTemplate->user_id !== $request->user()->id, 403);

        $checklistTemplate->update($request->validated());

        return back()->with('success', 'Template diperbarui');
    }

    public function destroy(ChecklistTemplate $checklistTemplate): RedirectResponse
    {
        abort_if($checklistTemplate->user_id !== request()->user()->id, 403);

        $checklistTemplate->delete();

        return back()->with('success', 'Template dihapus');
    }

    public function reorder(ReorderChecklistTemplatesRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $userId = $request->user()->id;

        DB::transaction(function () use ($validated, $userId): void {
            foreach ($validated['ids'] as $index => $id) {
                ChecklistTemplate::query()
                    ->forUser($userId)
                    ->where('format', $validated['format'])
                    ->whereKey($id)
                    ->update(['sort_order' => $index + 1]);
            }
        });

        return back();
    }
}

<?php

namespace App\Http\Controllers;

use App\Http\Requests\ReorderChecklistItemsRequest;
use App\Http\Requests\StoreChecklistItemRequest;
use App\Http\Requests\UpdateChecklistItemRequest;
use App\Models\ChecklistItem;
use App\Models\Content;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class ChecklistItemController extends Controller
{
    public function store(StoreChecklistItemRequest $request, Content $content): RedirectResponse
    {
        abort_if($content->user_id !== $request->user()->id, 403);

        $nextOrder = ((int) $content->checklistItems()->max('sort_order')) + 1;

        $content->checklistItems()->create([
            'label' => $request->validated('label'),
            'is_done' => false,
            'sort_order' => $nextOrder,
        ]);

        return back();
    }

    public function update(
        UpdateChecklistItemRequest $request,
        Content $content,
        ChecklistItem $checklistItem,
    ): RedirectResponse {
        abort_if($content->user_id !== $request->user()->id, 403);
        abort_if($checklistItem->content_id !== $content->id, 404);

        $checklistItem->update($request->validated());

        return back();
    }

    public function destroy(Content $content, ChecklistItem $checklistItem): RedirectResponse
    {
        abort_if($content->user_id !== request()->user()->id, 403);
        abort_if($checklistItem->content_id !== $content->id, 404);

        $checklistItem->delete();

        return back();
    }

    public function reorder(ReorderChecklistItemsRequest $request, Content $content): RedirectResponse
    {
        abort_if($content->user_id !== $request->user()->id, 403);

        $ids = $request->validated('ids');

        DB::transaction(function () use ($content, $ids): void {
            foreach ($ids as $index => $id) {
                $content->checklistItems()
                    ->whereKey($id)
                    ->update(['sort_order' => $index + 1]);
            }
        });

        return back();
    }
}

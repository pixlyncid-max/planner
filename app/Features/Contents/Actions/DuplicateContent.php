<?php

namespace App\Features\Contents\Actions;

use App\Models\Content;
use App\Models\User;
use App\Support\PlanLimits;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class DuplicateContent
{
    public function __construct(private readonly PlanLimits $planLimits) {}

    public function handle(User $actor, Content $content): Content
    {
        $workspace = $actor->workspace()->with('plan')->firstOrFail();

        if (! $this->planLimits->canAddContent($workspace)) {
            throw ValidationException::withMessages([
                'limit' => $this->planLimits->contentLimitMessage($workspace),
            ]);
        }

        $nextPosition = ((int) Content::query()
            ->forWorkspace($content->workspace_id)
            ->where('status', $content->status->value)
            ->max('board_position')) + 1;

        $copy = $content->replicate(['board_position', 'deleted_at']);
        $copy->title = Str::limit($content->title, 150, '').' (Salinan)';
        $copy->board_position = $nextPosition;
        $copy->created_by = $actor->id;
        $copy->updated_by = null;
        $copy->save();

        return $copy;
    }
}

<?php

namespace App\Features\Contents\Actions;

use App\Enums\ContentStatus;
use App\Enums\Platform;
use App\Models\Account;
use App\Models\Content;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

class UpdateContent
{
    public function __construct(private readonly MoveContentToStatus $moveAction) {}

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function handle(User $actor, Content $content, array $attributes): Content
    {
        $previousStatus = $content->status;
        $targetStatus = ContentStatus::from((string) $attributes['status']);

        $publishDateRaw = $attributes['publish_date'] ?? $attributes['publish_at'] ?? null;
        $publishAt = $publishDateRaw
            ? CarbonImmutable::parse((string) $publishDateRaw, (string) config('app.timezone'))
            : null;

        $type = $attributes['content_type'] ?? $attributes['format'] ?? $content->format->value;
        $account = Account::query()->find($attributes['account_id']);
        $platform = $attributes['platform']
            ?? $content->platform?->value
            ?? $account?->platform?->value
            ?? Platform::Instagram->value;

        $content->fill([
            'account_id' => $attributes['account_id'],
            'platform' => $platform,
            'pillar_id' => $attributes['pillar_id'] ?? null,
            'title' => $attributes['title'],
            'format' => $type,
            'content_type' => $type,
            'status' => $targetStatus,
            'publish_at' => $publishAt,
            'publish_date' => $publishAt?->toDateString(),
            'publish_time' => $publishAt?->format('H:i:s'),
            'reference_url' => $attributes['reference_url'] ?? null,
            'brief_url' => $attributes['brief_url'] ?? null,
            'design_url' => $attributes['design_url'] ?? null,
            'hook_text' => $attributes['hook_text'] ?? null,
            'body_copy' => $attributes['body_copy'] ?? null,
            'caption' => $attributes['caption'] ?? null,
            'production_notes' => $attributes['production_notes'] ?? $content->production_notes,
            'asset_url' => $attributes['asset_url'] ?? ($attributes['design_url'] ?? $content->asset_url),
            'updated_by' => $actor->id,
        ]);

        $this->moveAction->validateTransition($content, $targetStatus, $previousStatus);

        DB::transaction(function () use ($content, $previousStatus, $targetStatus): void {
            if ($targetStatus !== $previousStatus) {
                Content::query()
                    ->forWorkspace($content->workspace_id)
                    ->where('status', $previousStatus->value)
                    ->where('board_position', '>', $content->board_position)
                    ->decrement('board_position');

                $content->board_position = ((int) Content::query()
                    ->forWorkspace($content->workspace_id)
                    ->where('status', $targetStatus->value)
                    ->max('board_position')) + 1;
            }

            $content->save();
        });

        return $content;
    }
}

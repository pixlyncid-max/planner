<?php

namespace App\Features\Contents\Actions;

use App\Actions\Contents\ApplyChecklistTemplate;
use App\Enums\Platform;
use App\Models\Account;
use App\Models\Content;
use App\Models\User;
use App\Support\PlanLimits;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CreateContent
{
    public function __construct(
        private readonly PlanLimits $planLimits,
        private readonly ApplyChecklistTemplate $applyTemplate,
    ) {}

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function handle(User $actor, array $attributes): Content
    {
        $workspace = $actor->workspace()->with('plan')->firstOrFail();

        if (! $this->planLimits->canAddContent($workspace)) {
            throw ValidationException::withMessages([
                'limit' => $this->planLimits->contentLimitMessage($workspace),
            ]);
        }

        return DB::transaction(function () use ($actor, $workspace, $attributes): Content {
            $nextPosition = ((int) Content::query()
                ->where('status', $attributes['status'])
                ->max('board_position')) + 1;

            $publishDateRaw = $attributes['publish_date'] ?? $attributes['publish_at'] ?? null;
            $publishAt = $publishDateRaw
                ? CarbonImmutable::parse((string) $publishDateRaw, (string) config('app.timezone'))
                : null;

            $type = $attributes['content_type'] ?? $attributes['format'] ?? 'feed';
            $account = Account::query()->find($attributes['account_id']);
            $platform = $attributes['platform'] ?? $account?->platform?->value ?? Platform::Instagram->value;

            $content = Content::create([
                'workspace_id' => $workspace->id,
                'user_id' => $actor->id,
                'account_id' => $attributes['account_id'],
                'platform' => $platform,
                'pillar_id' => $attributes['pillar_id'] ?? null,
                'title' => $attributes['title'],
                'format' => $type,
                'content_type' => $type,
                'status' => $attributes['status'],
                'publish_at' => $publishAt,
                'publish_date' => $publishAt?->toDateString(),
                'publish_time' => $publishAt?->format('H:i:s'),
                'reference_url' => $attributes['reference_url'] ?? null,
                'brief_url' => $attributes['brief_url'] ?? null,
                'design_url' => $attributes['design_url'] ?? null,
                'hook_text' => $attributes['hook_text'] ?? null,
                'body_copy' => $attributes['body_copy'] ?? null,
                'caption' => $attributes['caption'] ?? null,
                'production_notes' => $attributes['production_notes'] ?? null,
                'asset_url' => $attributes['asset_url'] ?? ($attributes['design_url'] ?? null),
                'board_position' => $nextPosition,
                'created_by' => $actor->id,
            ]);

            $this->applyTemplate->handle($content);

            return $content;
        });
    }
}

<?php

namespace App\Features\Contents\Actions;

use App\Enums\ContentStatus;
use App\Models\ChecklistItem;
use App\Models\Content;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class MoveContentToStatus
{
    /**
     * Move a content item to a target status and board position within a transaction.
     *
     * @throws ValidationException
     */
    public function handle(Content $content, ContentStatus $targetStatus, int $targetPosition): Content
    {
        $this->validateTransition($content, $targetStatus);

        return DB::transaction(function () use ($content, $targetStatus, $targetPosition): Content {
            $locked = Content::query()->lockForUpdate()->findOrFail($content->id);
            $sourceStatus = $locked->status;
            $oldPosition = $locked->board_position;
            $workspaceId = $locked->workspace_id;

            if ($sourceStatus === $targetStatus) {
                $totalInColumn = Content::query()
                    ->forWorkspace($workspaceId)
                    ->where('status', $targetStatus->value)
                    ->count();

                $clampedPosition = max(1, min($targetPosition, max(1, $totalInColumn)));

                if ($clampedPosition < $oldPosition) {
                    Content::query()
                        ->forWorkspace($workspaceId)
                        ->where('status', $targetStatus->value)
                        ->where('id', '!=', $locked->id)
                        ->whereBetween('board_position', [$clampedPosition, $oldPosition - 1])
                        ->increment('board_position');
                } elseif ($clampedPosition > $oldPosition) {
                    Content::query()
                        ->forWorkspace($workspaceId)
                        ->where('status', $targetStatus->value)
                        ->where('id', '!=', $locked->id)
                        ->whereBetween('board_position', [$oldPosition + 1, $clampedPosition])
                        ->decrement('board_position');
                }

                $locked->board_position = $clampedPosition;
                $locked->save();

                return $locked;
            }

            Content::query()
                ->forWorkspace($workspaceId)
                ->where('status', $sourceStatus->value)
                ->where('board_position', '>', $oldPosition)
                ->decrement('board_position');

            $targetCount = Content::query()
                ->forWorkspace($workspaceId)
                ->where('status', $targetStatus->value)
                ->count();

            $clampedPosition = max(1, min($targetPosition, $targetCount + 1));

            Content::query()
                ->forWorkspace($workspaceId)
                ->where('status', $targetStatus->value)
                ->where('board_position', '>=', $clampedPosition)
                ->increment('board_position');

            $locked->status = $targetStatus;
            $locked->board_position = $clampedPosition;
            $locked->save();

            return $locked;
        });
    }

    /**
     * Validate business rules for moving content to a target status (C2).
     *
     * @throws ValidationException
     */
    public function validateTransition(Content $content, ContentStatus $targetStatus, ?ContentStatus $currentStatus = null): void
    {
        $fromStatus = $currentStatus ?? $content->status;

        if ($targetStatus->order() <= $fromStatus->order()) {
            return;
        }

        if ($targetStatus === ContentStatus::Review) {
            $counts = ChecklistItem::query()
                ->where('content_id', $content->id)
                ->selectRaw('COUNT(*) as total, SUM(CASE WHEN is_done = 0 THEN 1 ELSE 0 END) as incomplete')
                ->first();

            $totalItems = (int) ($counts?->total ?? 0);
            $incompleteCount = (int) ($counts?->incomplete ?? 0);

            if ($totalItems > 0 && $incompleteCount > 0) {
                throw ValidationException::withMessages([
                    'status' => "Belum bisa masuk Review: {$incompleteCount} item checklist belum selesai.",
                ]);
            }
        }

        $hasDate = $content->publish_at !== null || $content->publish_date !== null;

        if ($targetStatus === ContentStatus::Scheduled) {
            $missingDate = ! $hasDate;
            $missingCaption = trim((string) $content->caption) === '';

            if ($missingDate && $missingCaption) {
                throw ValidationException::withMessages([
                    'status' => 'Belum bisa dijadwalkan: isi tanggal tayang dan caption dulu.',
                ]);
            }
            if ($missingDate) {
                throw ValidationException::withMessages([
                    'status' => 'Belum bisa dijadwalkan: isi tanggal tayang dulu.',
                ]);
            }
            if ($missingCaption) {
                throw ValidationException::withMessages([
                    'status' => 'Belum bisa dijadwalkan: isi caption dulu.',
                ]);
            }
        }

        if ($targetStatus === ContentStatus::Published && ! $hasDate) {
            throw ValidationException::withMessages([
                'status' => 'Belum bisa diterbitkan: isi tanggal tayang dulu.',
            ]);
        }
    }
}

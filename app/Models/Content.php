<?php

namespace App\Models;

use App\Enums\ContentFormat;
use App\Enums\ContentStatus;
use App\Enums\ContentType;
use App\Enums\Platform;
use App\Models\Concerns\BelongsToWorkspace;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Database\Factories\ContentFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Content extends Model
{
    /** @use HasFactory<ContentFactory> */
    use BelongsToWorkspace, HasFactory, SoftDeletes;

    protected $fillable = [
        'workspace_id',
        'user_id',
        'account_id',
        'platform',
        'pillar_id',
        'title',
        'format',
        'content_type',
        'status',
        'publish_at',
        'publish_date',
        'publish_time',
        'reference_url',
        'brief_url',
        'design_url',
        'hook_text',
        'body_copy',
        'caption',
        'production_notes',
        'asset_url',
        'board_position',
        'created_by',
        'updated_by',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'format' => ContentFormat::class,
            'content_type' => ContentType::class,
            'platform' => Platform::class,
            'status' => ContentStatus::class,
            'publish_at' => 'datetime',
            'publish_date' => 'date',
            'board_position' => 'integer',
        ];
    }

    /**
     * @return HasOne<Report, $this>
     */
    public function report(): HasOne
    {
        return $this->hasOne(Report::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<Account, $this>
     */
    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class);
    }

    /**
     * @return BelongsTo<Pillar, $this>
     */
    public function pillar(): BelongsTo
    {
        return $this->belongsTo(Pillar::class);
    }

    /**
     * @return HasMany<ChecklistItem, $this>
     */
    public function checklistItems(): HasMany
    {
        return $this->hasMany(ChecklistItem::class)->orderBy('sort_order');
    }

    /**
     * @param  Builder<Content>  $query
     * @return Builder<Content>
     */
    public function scopeForUser(Builder $query, int $userId): Builder
    {
        return $query->where('user_id', $userId);
    }

    /**
     * @param  Builder<Content>  $query
     * @return Builder<Content>
     */
    public function scopeForAccount(Builder $query, int|string|null $accountId): Builder
    {
        if ($accountId === null || $accountId === '') {
            return $query;
        }

        return $query->where('account_id', (int) $accountId);
    }

    /**
     * @param  Builder<Content>  $query
     * @return Builder<Content>
     */
    public function scopeSearch(Builder $query, ?string $term): Builder
    {
        $trimmed = trim((string) $term);

        if ($trimmed === '') {
            return $query;
        }

        $pattern = '%'.$trimmed.'%';

        return $query->where(function (Builder $subQuery) use ($pattern) {
            $subQuery->where('title', 'like', $pattern)
                ->orWhere('hook_text', 'like', $pattern)
                ->orWhere('body_copy', 'like', $pattern)
                ->orWhere('caption', 'like', $pattern)
                ->orWhere('production_notes', 'like', $pattern);
        });
    }

    /**
     * Filter contents scheduled in the Monday-to-Sunday week containing $date.
     *
     * @param  Builder<Content>  $query
     * @return Builder<Content>
     */
    public function scopeInWeek(Builder $query, CarbonInterface|string $date): Builder
    {
        $target = CarbonImmutable::parse($date);
        $start = $target->startOfWeek(CarbonInterface::MONDAY)->startOfDay();
        $end = $target->endOfWeek(CarbonInterface::SUNDAY)->endOfDay();

        return $query->whereBetween('publish_at', [$start, $end]);
    }

    /**
     * Filter contents scheduled in the calendar month containing $date.
     *
     * @param  Builder<Content>  $query
     * @return Builder<Content>
     */
    public function scopeInMonth(Builder $query, CarbonInterface|string $date): Builder
    {
        $target = CarbonImmutable::parse($date);
        $start = $target->startOfMonth()->startOfDay();
        $end = $target->endOfMonth()->endOfDay();

        return $query->whereBetween('publish_at', [$start, $end]);
    }

    /**
     * Order contents by ascending publish_at, placing unscheduled items last.
     *
     * @param  Builder<Content>  $query
     * @return Builder<Content>
     */
    public function scopeOrderedForTable(Builder $query): Builder
    {
        return $query->orderByRaw('publish_at IS NULL ASC')
            ->orderBy('publish_at', 'asc')
            ->orderBy('id', 'asc');
    }
}

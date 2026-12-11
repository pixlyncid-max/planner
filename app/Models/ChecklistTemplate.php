<?php

namespace App\Models;

use App\Enums\ContentType;
use App\Models\Concerns\BelongsToWorkspace;
use Database\Factories\ChecklistTemplateFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ChecklistTemplate extends Model
{
    /** @use HasFactory<ChecklistTemplateFactory> */
    use BelongsToWorkspace, HasFactory;

    protected $fillable = [
        'workspace_id',
        'name',
        'description',
        'content_type',
        'sort_order',
        'archived_at',
    ];

    protected function casts(): array
    {
        return [
            'content_type' => ContentType::class,
            'sort_order' => 'integer',
            'archived_at' => 'datetime',
        ];
    }

    /**
     * @return HasMany<ChecklistTemplateItem, $this>
     */
    public function items(): HasMany
    {
        return $this->hasMany(ChecklistTemplateItem::class, 'template_id')
            ->orderBy('sort_order');
    }

    /**
     * @param  Builder<ChecklistTemplate>  $query
     * @return Builder<ChecklistTemplate>
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->whereNull('archived_at');
    }
}

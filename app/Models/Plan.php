<?php

namespace App\Models;

use App\Enums\PlanCode;
use Database\Factories\PlanFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Plan extends Model
{
    /** @use HasFactory<PlanFactory> */
    use HasFactory;

    protected $fillable = [
        'code',
        'name',
        'description',
        'max_accounts',
        'max_contents',
        'included_members',
        'can_add_members',
        'member_pack_size',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'code' => PlanCode::class,
            'max_accounts' => 'integer',
            'max_contents' => 'integer',
            'included_members' => 'integer',
            'can_add_members' => 'boolean',
            'member_pack_size' => 'integer',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return HasMany<PlanPrice, $this>
     */
    public function prices(): HasMany
    {
        return $this->hasMany(PlanPrice::class);
    }

    /**
     * @return HasMany<Workspace, $this>
     */
    public function workspaces(): HasMany
    {
        return $this->hasMany(Workspace::class);
    }
}

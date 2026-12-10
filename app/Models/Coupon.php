<?php

namespace App\Models;

use App\Enums\BillingCycle;
use App\Enums\CouponType;
use Database\Factories\CouponFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Coupon extends Model
{
    /** @use HasFactory<CouponFactory> */
    use HasFactory;

    protected $fillable = [
        'code',
        'name',
        'type',
        'value',
        'plan_id',
        'billing_cycle',
        'valid_from',
        'valid_until',
        'max_redemptions',
        'one_per_workspace',
        'is_active',
        'note',
    ];

    protected function casts(): array
    {
        return [
            'type' => CouponType::class,
            'value' => 'integer',
            'billing_cycle' => BillingCycle::class,
            'valid_from' => 'date',
            'valid_until' => 'date',
            'max_redemptions' => 'integer',
            'one_per_workspace' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Plan, $this>
     */
    public function plan(): BelongsTo
    {
        return $this->belongsTo(Plan::class);
    }

    /**
     * @return HasMany<CouponRedemption, $this>
     */
    public function redemptions(): HasMany
    {
        return $this->hasMany(CouponRedemption::class);
    }
}

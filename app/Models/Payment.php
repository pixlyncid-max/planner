<?php

namespace App\Models;

use App\Enums\BillingCycle;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use Database\Factories\PaymentFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Payment extends Model
{
    /** @use HasFactory<PaymentFactory> */
    use HasFactory;

    protected $fillable = [
        'workspace_id',
        'plan_id',
        'billing_cycle',
        'quantity',
        'months',
        'base_amount',
        'member_packs',
        'member_amount',
        'discount_amount',
        'coupon_id',
        'registration_token_id',
        'total_amount',
        'is_complimentary',
        'method',
        'paid_at',
        'status',
        'note',
        'proof_path',
        'recorded_by',
        'voided_at',
        'voided_by',
        'void_reason',
    ];

    protected function casts(): array
    {
        return [
            'billing_cycle' => BillingCycle::class,
            'quantity' => 'integer',
            'months' => 'integer',
            'base_amount' => 'integer',
            'member_packs' => 'integer',
            'member_amount' => 'integer',
            'discount_amount' => 'integer',
            'total_amount' => 'integer',
            'is_complimentary' => 'boolean',
            'method' => PaymentMethod::class,
            'paid_at' => 'datetime',
            'status' => PaymentStatus::class,
            'voided_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<RegistrationToken, $this>
     */
    public function registrationToken(): BelongsTo
    {
        return $this->belongsTo(RegistrationToken::class);
    }

    /**
     * @return BelongsTo<Workspace, $this>
     */
    public function workspace(): BelongsTo
    {
        return $this->belongsTo(Workspace::class);
    }

    /**
     * @return BelongsTo<Plan, $this>
     */
    public function plan(): BelongsTo
    {
        return $this->belongsTo(Plan::class);
    }

    /**
     * @return BelongsTo<Coupon, $this>
     */
    public function coupon(): BelongsTo
    {
        return $this->belongsTo(Coupon::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }

    /**
     * @return HasOne<SubscriptionPeriod, $this>
     */
    public function subscriptionPeriod(): HasOne
    {
        return $this->hasOne(SubscriptionPeriod::class);
    }
}

<?php

namespace App\Models;

use App\Enums\BillingCycle;
use App\Enums\RegistrationTokenStatus;
use Database\Factories\RegistrationTokenFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class RegistrationToken extends Model
{
    /** @use HasFactory<RegistrationTokenFactory> */
    use HasFactory;

    protected $fillable = [
        'code',
        'plan_id',
        'billing_cycle',
        'quantity',
        'months',
        'extra_member_packs',
        'label',
        'batch_ref',
        'valid_until',
        'status',
        'redeemed_at',
        'redeemed_by',
        'workspace_id',
        'revoked_at',
        'revoked_by',
        'revoke_reason',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'billing_cycle' => BillingCycle::class,
            'quantity' => 'integer',
            'months' => 'integer',
            'extra_member_packs' => 'integer',
            'valid_until' => 'date',
            'status' => RegistrationTokenStatus::class,
            'redeemed_at' => 'datetime',
            'revoked_at' => 'datetime',
        ];
    }

    public function isExpired(): bool
    {
        return $this->status === RegistrationTokenStatus::Available
            && $this->valid_until !== null
            && $this->valid_until->lt(now()->startOfDay());
    }

    /**
     * @return BelongsTo<Plan, $this>
     */
    public function plan(): BelongsTo
    {
        return $this->belongsTo(Plan::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function redeemedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'redeemed_by');
    }

    /**
     * @return BelongsTo<Workspace, $this>
     */
    public function workspace(): BelongsTo
    {
        return $this->belongsTo(Workspace::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function revokedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'revoked_by');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return HasOne<Payment, $this>
     */
    public function payment(): HasOne
    {
        return $this->hasOne(Payment::class, 'registration_token_id');
    }
}

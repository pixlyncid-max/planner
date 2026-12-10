<?php

namespace App\Features\Admin\Payments\Actions;

use App\Enums\BillingCycle;
use App\Models\Payment;
use App\Models\User;
use App\Models\Workspace;

class ComplimentaryExtension
{
    public function __construct(private readonly RecordPayment $recordPayment) {}

    /**
     * @param  array{
     *     plan_id: int,
     *     billing_cycle: BillingCycle|string,
     *     quantity?: int,
     *     extra_member_packs?: int,
     *     reason: string,
     *     paid_at?: string|null
     * }  $data
     */
    public function handle(Workspace $workspace, User $admin, array $data): Payment
    {
        return $this->recordPayment->handle($workspace, $admin, [
            'plan_id' => $data['plan_id'],
            'billing_cycle' => $data['billing_cycle'],
            'quantity' => $data['quantity'] ?? 1,
            'extra_member_packs' => $data['extra_member_packs'] ?? 0,
            'paid_at' => $data['paid_at'] ?? null,
            'note' => $data['reason'],
            'is_complimentary' => true,
        ]);
    }
}

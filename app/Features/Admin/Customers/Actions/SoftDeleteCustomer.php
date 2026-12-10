<?php

namespace App\Features\Admin\Customers\Actions;

use App\Models\User;
use App\Support\ActivityLogger;
use Illuminate\Support\Facades\DB;

class SoftDeleteCustomer
{
    public function __construct(private readonly ActivityLogger $activityLogger) {}

    public function handle(User $customer, User $admin): void
    {
        DB::transaction(function () use ($customer, $admin): void {
            if ($customer->workspace) {
                $customer->workspace->users()->delete();
                $customer->workspace->delete();
            } else {
                $customer->delete();
            }

            $this->activityLogger->log(
                workspaceId: $customer->workspace_id,
                actor: $admin,
                event: 'customer.soft_deleted',
                description: "Pelanggan {$customer->name} dihapus lunak",
                subjectType: 'workspace',
                subjectId: $customer->workspace_id,
            );
        });
    }
}

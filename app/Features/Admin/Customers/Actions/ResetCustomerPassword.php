<?php

namespace App\Features\Admin\Customers\Actions;

use App\Models\User;
use App\Support\ActivityLogger;

class ResetCustomerPassword
{
    public function __construct(private readonly ActivityLogger $activityLogger) {}

    public function handle(User $customer, User $admin, string $password): void
    {
        $customer->update([
            'password' => $password,
            'must_change_password' => true,
        ]);

        $this->activityLogger->log(
            workspaceId: $customer->workspace_id,
            actor: $admin,
            event: 'customer.password_reset',
            description: "Kata sandi pelanggan {$customer->name} direset oleh admin",
            subjectType: 'user',
            subjectId: $customer->id,
        );
    }
}

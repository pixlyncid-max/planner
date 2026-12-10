<?php

namespace Database\Seeders;

use App\Enums\BillingCycle;
use App\Enums\PlanCode;
use App\Models\Plan;
use App\Models\PlanPrice;
use Illuminate\Database\Seeder;

class PlanSeeder extends Seeder
{
    /**
     * Seed default plans and example prices (nilai contoh, dapat diubah dari panel admin).
     */
    public function run(): void
    {
        $starter = Plan::updateOrCreate(
            ['code' => PlanCode::Starter->value],
            [
                'name' => 'Starter',
                'description' => 'Untuk kreator tunggal (nilai contoh).',
                'max_accounts' => 3,
                'max_contents' => 150,
                'included_members' => 0,
                'can_add_members' => false,
                'member_pack_size' => 5,
                'sort_order' => 1,
                'is_active' => true,
            ],
        );

        $pro = Plan::updateOrCreate(
            ['code' => PlanCode::Pro->value],
            [
                'name' => 'Pro',
                'description' => 'Untuk tim dan agensi (nilai contoh).',
                'max_accounts' => 15,
                'max_contents' => null,
                'included_members' => 5,
                'can_add_members' => true,
                'member_pack_size' => 5,
                'sort_order' => 2,
                'is_active' => true,
            ],
        );

        // Contoh harga awal (bisa diubah dari admin)
        $examplePrices = [
            [$starter->id, BillingCycle::Monthly->value, 49000, 0],
            [$starter->id, BillingCycle::Yearly->value, 490000, 0],
            [$pro->id, BillingCycle::Monthly->value, 149000, 50000],
            [$pro->id, BillingCycle::Yearly->value, 1490000, 500000],
        ];

        foreach ($examplePrices as [$planId, $cycle, $price, $memberPackPrice]) {
            PlanPrice::updateOrCreate(
                ['plan_id' => $planId, 'billing_cycle' => $cycle],
                [
                    'price' => $price,
                    'member_pack_price' => $memberPackPrice,
                    'is_active' => true,
                ],
            );
        }
    }
}

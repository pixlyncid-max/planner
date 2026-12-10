<?php

namespace Tests\Feature;

use App\Enums\ContentStatus;
use App\Models\Account;
use App\Models\Content;
use App\Models\Pillar;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class PillarSummaryTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
    }

    public function test_pillar_summary_counts_by_month_including_empty_pillars_and_unassigned(): void
    {
        $account = Account::factory()->create(['user_id' => $this->user->id]);
        $edukasi = Pillar::factory()->create(['user_id' => $this->user->id, 'name' => 'Edukasi']);
        $promosi = Pillar::factory()->create(['user_id' => $this->user->id, 'name' => 'Promosi']);
        Pillar::factory()->create(['user_id' => $this->user->id, 'name' => 'Tren']); // Empty in Dec 2026

        Content::factory()->create([
            'account_id' => $account->id,
            'pillar_id' => $edukasi->id,
            'status' => ContentStatus::Published,
            'publish_at' => '2026-12-08',
        ]);
        Content::factory()->create([
            'account_id' => $account->id,
            'pillar_id' => $edukasi->id,
            'status' => ContentStatus::Idea,
            'publish_at' => '2026-12-15',
        ]);
        Content::factory()->create([
            'account_id' => $account->id,
            'pillar_id' => $promosi->id,
            'status' => ContentStatus::Scheduled,
            'publish_at' => '2026-12-20',
        ]);
        Content::factory()->create([
            'account_id' => $account->id,
            'pillar_id' => null,
            'status' => ContentStatus::Production,
            'publish_at' => '2026-12-22',
        ]);
        // Outside month (Jan 2027) -> excluded
        Content::factory()->create([
            'account_id' => $account->id,
            'pillar_id' => $edukasi->id,
            'status' => ContentStatus::Idea,
            'publish_at' => '2027-01-05',
        ]);

        $this->actingAs($this->user)
            ->get('/pilar?bulan=2026-12')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Pillars/Index')
                ->where('activeMonth', '2026-12')
                ->where('grandTotal', 4)
                ->has('rows', 4)
                ->where('rows.0.name', 'Edukasi')
                ->where('rows.0.total', 2)
                ->where('rows.0.percentage', 50)
                ->where('rows.0.byStatus.published', 1)
                ->where('rows.0.byStatus.idea', 1)
                ->where('rows.1.name', 'Promosi')
                ->where('rows.1.total', 1)
                ->where('rows.2.name', 'Tren')
                ->where('rows.2.total', 0)
                ->where('rows.3.name', 'Tanpa pilar')
                ->where('rows.3.total', 1),
            );
    }

    public function test_pillar_summary_respects_account_filter(): void
    {
        $accountA = Account::factory()->create(['user_id' => $this->user->id]);
        $accountB = Account::factory()->create(['user_id' => $this->user->id]);
        $edukasi = Pillar::factory()->create(['user_id' => $this->user->id, 'name' => 'Edukasi']);

        Content::factory()->count(2)->create([
            'account_id' => $accountA->id,
            'pillar_id' => $edukasi->id,
            'publish_at' => '2026-12-10',
        ]);
        Content::factory()->create([
            'account_id' => $accountB->id,
            'pillar_id' => $edukasi->id,
            'publish_at' => '2026-12-10',
        ]);

        $this->actingAs($this->user)
            ->get("/pilar?bulan=2026-12&akun={$accountA->id}")
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('activeAccountId', $accountA->id)
                ->where('grandTotal', 2)
                ->where('rows.0.total', 2),
            );
    }

    public function test_table_filter_by_pillar_and_month_matches_summary_counts(): void
    {
        $account = Account::factory()->create(['user_id' => $this->user->id]);
        $edukasi = Pillar::factory()->create(['user_id' => $this->user->id, 'name' => 'Edukasi']);
        $promosi = Pillar::factory()->create(['user_id' => $this->user->id, 'name' => 'Promosi']);

        Content::factory()->count(2)->create([
            'account_id' => $account->id,
            'pillar_id' => $edukasi->id,
            'publish_at' => '2026-12-10',
        ]);
        Content::factory()->create([
            'account_id' => $account->id,
            'pillar_id' => $promosi->id,
            'publish_at' => '2026-12-10',
        ]);
        Content::factory()->create([
            'account_id' => $account->id,
            'pillar_id' => null,
            'publish_at' => '2026-12-12',
        ]);

        $this->actingAs($this->user)
            ->get("/konten?tampilan=tabel&pilar={$edukasi->id}&bulan=2026-12")
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('contents', 2)
                ->where('activePillar.id', $edukasi->id)
                ->where('activeMonthFilter', '2026-12'),
            );

        $this->actingAs($this->user)
            ->get('/konten?tampilan=tabel&pilar=none&bulan=2026-12')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('contents', 1)
                ->where('activePillar.id', 'none'),
            );
    }
}

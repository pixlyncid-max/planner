<?php

namespace Tests\Feature;

use App\Models\Account;
use App\Models\Content;
use App\Models\Pillar;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class AuditAndPerformanceTest extends TestCase
{
    use RefreshDatabase;

    public function test_all_protected_routes_require_authentication(): void
    {
        $this->get('/konten')->assertRedirect('/login');
        $this->get('/pilar')->assertRedirect('/login');
        $this->get('/pengaturan')->assertRedirect('/login');
        $this->get('/data/export/json')->assertRedirect('/login');
        $this->get('/data/export/csv')->assertRedirect('/login');

        $this->post('/accounts', [])->assertRedirect('/login');
        $this->post('/contents', [])->assertRedirect('/login');
        $this->post('/pillars', [])->assertRedirect('/login');
        $this->post('/checklist-templates', [])->assertRedirect('/login');
        $this->post('/data/import', [])->assertRedirect('/login');
    }

    public function test_invalid_or_archived_query_filters_fail_gracefully(): void
    {
        $user = User::factory()->create();
        $archived = Account::factory()->create(['archived_at' => now()]);

        $this->actingAs($user)
            ->get("/konten?akun={$archived->id}&bulan=2026-99&pilar=99999")
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('activeAccountId', null)
                ->where('activePillar', null)
                ->where('activeMonthFilter', null),
            );

        $this->actingAs($user)
            ->get('/konten?akun=abc')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('activeAccountId', null),
            );
    }

    public function test_2000_contents_render_without_n_plus_one_queries(): void
    {
        $user = User::factory()->create();
        $accounts = Account::factory()->count(3)->create(['user_id' => $user->id]);
        $pillars = Pillar::factory()->count(5)->create(['user_id' => $user->id]);

        Content::factory()
            ->count(2000)
            ->sequence(fn ($seq) => [
                'user_id' => $user->id,
                'account_id' => $accounts[$seq->index % 3]->id,
                'pillar_id' => $pillars[$seq->index % 5]->id,
                'publish_at' => '2026-12-'.str_pad((string) (($seq->index % 28) + 1), 2, '0', STR_PAD_LEFT).' 00:00:00',
            ])
            ->create();

        $views = [
            '/konten?tampilan=tabel',
            '/konten?tampilan=papan',
            '/konten?tampilan=kalender&bulan=2026-12',
            '/pilar?bulan=2026-12',
        ];

        foreach ($views as $url) {
            DB::flushQueryLog();
            DB::enableQueryLog();

            $this->actingAs($user)->get($url)->assertOk();

            $queryCount = count(DB::getQueryLog());
            DB::disableQueryLog();

            $this->assertLessThanOrEqual(
                15,
                $queryCount,
                "Expected <= 15 queries for {$url} with 2000 contents, got {$queryCount}.",
            );
        }
    }
}

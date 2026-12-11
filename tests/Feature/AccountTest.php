<?php

namespace Tests\Feature;

use App\Enums\Platform;
use App\Models\Account;
use App\Models\Content;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class AccountTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
    }

    public function test_authenticated_user_can_create_account(): void
    {
        $response = $this->actingAs($this->user)->post('/accounts', [
            'name' => 'Kopi Senja',
            'platform' => Platform::Instagram->value,
            'color' => '#e8883a',
            'weekly_target' => 3,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success', 'Akun ditambahkan');

        $this->assertDatabaseHas('accounts', [
            'name' => 'Kopi Senja',
            'platform' => 'instagram',
            'color' => '#e8883a',
            'weekly_target' => 3,
        ]);
    }

    public function test_create_account_validates_inputs(): void
    {
        $response = $this->actingAs($this->user)->post('/accounts', [
            'name' => str_repeat('a', 81),
            'platform' => 'invalid-platform',
            'color' => '#123456',
            'weekly_target' => 31,
        ]);

        $response->assertSessionHasErrors(['name', 'platform', 'color', 'weekly_target']);

        $emptyResponse = $this->actingAs($this->user)->post('/accounts', [
            'name' => '',
            'platform' => '',
            'color' => '',
            'weekly_target' => -1,
        ]);

        $emptyResponse->assertSessionHasErrors(['name', 'color', 'weekly_target']);

        // Creating an account with name only (omitting platform) succeeds with default platform
        $nameOnlyResponse = $this->actingAs($this->user)->post('/accounts', [
            'name' => 'Studio Utama',
            'color' => '#e8883a',
            'weekly_target' => 2,
        ]);

        $nameOnlyResponse->assertRedirect()->assertSessionHasNoErrors();
        $this->assertDatabaseHas('accounts', [
            'workspace_id' => $this->user->workspace_id,
            'name' => 'Studio Utama',
        ]);
    }

    public function test_authenticated_user_can_update_account(): void
    {
        $account = Account::factory()->create([
            'user_id' => $this->user->id,
            'name' => 'Akun Lama',
            'platform' => Platform::Instagram,
            'color' => '#e8883a',
            'weekly_target' => 2,
        ]);

        $response = $this->actingAs($this->user)->put("/accounts/{$account->id}", [
            'name' => 'Akun Baru',
            'platform' => Platform::Linkedin->value,
            'color' => '#4a86f0',
            'weekly_target' => 5,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success', 'Akun diperbarui');

        $this->assertDatabaseHas('accounts', [
            'id' => $account->id,
            'name' => 'Akun Baru',
            'platform' => 'linkedin',
            'color' => '#4a86f0',
            'weekly_target' => 5,
        ]);
    }

    public function test_archiving_account_with_contents_preserves_contents_and_hides_account(): void
    {
        $account = Account::factory()->create(['user_id' => $this->user->id, 'name' => 'Kopi Senja']);
        $content = Content::factory()->create(['account_id' => $account->id]);

        $response = $this->actingAs($this->user)->post("/accounts/{$account->id}/archive");

        $response->assertRedirect();
        $response->assertSessionHas('success', 'Akun diarsipkan');

        $this->assertNotNull($account->fresh()->archived_at);
        $this->assertDatabaseHas('contents', ['id' => $content->id, 'account_id' => $account->id]);

        $this->actingAs($this->user)
            ->get('/konten')
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Planner/Index')
                ->has('accounts', 0)
                ->where('totalContentCount', 0),
            );
    }

    public function test_content_page_shares_active_accounts_and_filters_by_account_query(): void
    {
        $accountA = Account::factory()->create(['user_id' => $this->user->id, 'name' => 'Akun A', 'sort_order' => 1]);
        $accountB = Account::factory()->create(['user_id' => $this->user->id, 'name' => 'Akun B', 'sort_order' => 2]);
        Content::factory()->count(2)->create(['account_id' => $accountA->id]);
        Content::factory()->count(1)->create(['account_id' => $accountB->id]);

        $this->actingAs($this->user)
            ->get("/konten?akun={$accountA->id}&tampilan=papan&q=kopi")
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Planner/Index')
                ->where('activeAccountId', $accountA->id)
                ->where('filters.view', 'board')
                ->where('filters.q', 'kopi')
                ->where('totalContentCount', 3)
                ->has('accounts', 2)
                ->where('accounts.0.id', $accountA->id)
                ->where('accounts.0.contentCount', 2)
                ->where('accounts.1.id', $accountB->id)
                ->where('accounts.1.contentCount', 1),
            );
    }
}

<?php

namespace App\Services;

use App\Enums\BillingCycle;
use App\Enums\EffectsPreference;
use App\Enums\PlanCode;
use App\Enums\Role;
use App\Enums\WorkspaceStatus;
use App\Features\Workspaces\Actions\CreateWorkspace;
use App\Models\Workspace;
use App\Support\UsernameGenerator;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class LegacyWorkspaceMigrator
{
    /**
     * Idempotently migrate legacy single-user/user_id records to workspaces and Draf 3 columns.
     *
     * @return array{workspaces_created: int, periods_created: int, accounts_updated: int, pillars_updated: int, contents_updated: int, usernames_updated: int, templates_seeded: int}
     */
    public function run(): array
    {
        return DB::transaction(function (): array {
            $stats = [
                'workspaces_created' => 0,
                'periods_created' => 0,
                'accounts_updated' => 0,
                'pillars_updated' => 0,
                'contents_updated' => 0,
                'usernames_updated' => 0,
                'templates_seeded' => 0,
            ];

            $defaultPlanId = DB::table('plans')->where('code', PlanCode::Starter->value)->value('id');
            if ($defaultPlanId === null) {
                $defaultPlanId = DB::table('plans')->insertGetId([
                    'code' => PlanCode::Starter->value,
                    'name' => 'Starter',
                    'description' => 'Paket awal',
                    'max_accounts' => 3,
                    'max_contents' => 150,
                    'included_members' => 0,
                    'can_add_members' => false,
                    'member_pack_size' => 5,
                    'is_active' => true,
                    'sort_order' => 1,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            $legacyUsers = DB::table('users')
                ->where('role', '!=', Role::Admin->value)
                ->whereNull('workspace_id')
                ->get();

            foreach ($legacyUsers as $user) {
                $cycle = in_array($user->subscription_plan ?? null, [BillingCycle::Monthly->value, BillingCycle::Yearly->value], true)
                    ? $user->subscription_plan
                    : BillingCycle::Monthly->value;

                $expiresOn = $user->subscription_ends_at
                    ? CarbonImmutable::parse($user->subscription_ends_at)->toDateString()
                    : null;

                $workspaceId = DB::table('workspaces')->insertGetId([
                    'name' => $user->name,
                    'plan_id' => $defaultPlanId,
                    'billing_cycle' => $cycle,
                    'extra_member_packs' => 0,
                    'status' => ($user->is_active ?? true) ? WorkspaceStatus::Active->value : WorkspaceStatus::Suspended->value,
                    'expires_on' => $expiresOn,
                    'created_at' => $user->created_at ?? now(),
                    'updated_at' => now(),
                ]);

                $stats['workspaces_created']++;

                DB::table('users')->where('id', $user->id)->update([
                    'workspace_id' => $workspaceId,
                    'role' => Role::Owner->value,
                    'must_change_password' => false,
                    'theme_preference' => 'dark',
                    'updated_at' => now(),
                ]);

                if ($expiresOn !== null) {
                    $startsOn = $user->created_at
                        ? CarbonImmutable::parse($user->created_at)->toDateString()
                        : CarbonImmutable::now()->toDateString();

                    if ($startsOn > $expiresOn) {
                        $startsOn = $expiresOn;
                    }

                    DB::table('subscription_periods')->insert([
                        'workspace_id' => $workspaceId,
                        'plan_id' => $defaultPlanId,
                        'billing_cycle' => $cycle,
                        'months' => $cycle === BillingCycle::Yearly->value ? 12 : 1,
                        'starts_on' => $startsOn,
                        'ends_on' => $expiresOn,
                        'payment_id' => null,
                        'created_at' => now(),
                    ]);

                    $stats['periods_created']++;
                }
            }

            $userWorkspaceMap = DB::table('users')
                ->whereNotNull('workspace_id')
                ->pluck('workspace_id', 'id');

            foreach (['accounts', 'pillars'] as $table) {
                if (! Schema::hasColumn($table, 'user_id')) {
                    continue;
                }

                $rows = DB::table($table)->whereNull('workspace_id')->get(['id', 'user_id']);
                foreach ($rows as $row) {
                    $wsId = $row->user_id ? ($userWorkspaceMap[$row->user_id] ?? null) : null;
                    if ($wsId !== null) {
                        DB::table($table)->where('id', $row->id)->update(['workspace_id' => $wsId]);
                        $stats["{$table}_updated"]++;
                    }
                }
            }

            $contents = DB::table('contents')->get();
            foreach ($contents as $content) {
                $updates = [];

                if ($content->workspace_id === null && property_exists($content, 'user_id') && $content->user_id !== null) {
                    $wsId = $userWorkspaceMap[$content->user_id] ?? null;
                    if ($wsId !== null) {
                        $updates['workspace_id'] = $wsId;
                    }
                }

                if ($content->content_type === null && property_exists($content, 'format') && $content->format !== null) {
                    $updates['content_type'] = $content->format;
                }

                if ($content->publish_date === null && property_exists($content, 'publish_at') && $content->publish_at !== null) {
                    $dt = CarbonImmutable::parse($content->publish_at);
                    $updates['publish_date'] = $dt->toDateString();
                    $time = $dt->format('H:i:s');
                    if ($time !== '00:00:00') {
                        $updates['publish_time'] = $time;
                    }
                }

                if ($content->design_url === null && property_exists($content, 'asset_url') && $content->asset_url !== null) {
                    $updates['design_url'] = $content->asset_url;
                }

                if ($content->body_copy === null && property_exists($content, 'production_notes') && $content->production_notes !== null) {
                    $updates['body_copy'] = $content->production_notes;
                }

                if ($updates !== []) {
                    DB::table('contents')->where('id', $content->id)->update($updates);
                    $stats['contents_updated']++;
                }
            }

            // Backfill missing usernames and effects_preference (Draf 3)
            if (Schema::hasColumn('users', 'username')) {
                $usernameGenerator = new UsernameGenerator();
                $usersNeedingUsername = DB::table('users')
                    ->where(function ($q): void {
                        $q->whereNull('username')->orWhere('username', '');
                    })
                    ->orderBy('id')
                    ->get(['id', 'email']);

                foreach ($usersNeedingUsername as $u) {
                    DB::table('users')->where('id', $u->id)->update([
                        'username' => $usernameGenerator->fromEmail((string) $u->email, (int) $u->id),
                    ]);
                    $stats['usernames_updated']++;
                }
            }

            if (Schema::hasColumn('users', 'effects_preference')) {
                DB::table('users')
                    ->whereNull('effects_preference')
                    ->update(['effects_preference' => EffectsPreference::Full->value]);
            }

            // Ensure every workspace has default checklist templates (Draf 3)
            if (Schema::hasTable('checklist_template_items') && Schema::hasColumn('checklist_templates', 'workspace_id')) {
                $createWorkspace = app(CreateWorkspace::class);
                foreach (Workspace::query()->get() as $ws) {
                    $hadTemplates = DB::table('checklist_templates')->where('workspace_id', $ws->id)->exists();
                    if (! $hadTemplates) {
                        $createWorkspace->seedDefaultTemplates($ws);
                        $stats['templates_seeded']++;
                    }
                }
            }

            return $stats;
        });
    }
}

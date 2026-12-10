<?php

namespace App\Support;

use App\Models\Account;
use App\Models\AppSetting;
use App\Models\Content;
use App\Models\Workspace;

class PlanLimits
{
    public function activeAccountsCount(Workspace $workspace): int
    {
        return Account::withoutGlobalScope('workspace')
            ->where('workspace_id', $workspace->id)
            ->whereNull('archived_at')
            ->count();
    }

    public function activeContentsCount(Workspace $workspace): int
    {
        return Content::withoutGlobalScope('workspace')
            ->where('workspace_id', $workspace->id)
            ->whereNull('deleted_at')
            ->count();
    }

    public function canAddAccount(Workspace $workspace): bool
    {
        $maxAccounts = $workspace->plan?->max_accounts;

        if ($maxAccounts === null) {
            return true;
        }

        return $this->activeAccountsCount($workspace) < $maxAccounts;
    }

    public function canAddContent(Workspace $workspace): bool
    {
        $maxContents = $workspace->plan?->max_contents;

        if ($maxContents === null) {
            return true;
        }

        return $this->activeContentsCount($workspace) < $maxContents;
    }

    public function accountLimitMessage(Workspace $workspace): string
    {
        $planName = $workspace->plan?->name ?? 'Starter';
        $maxAccounts = $workspace->plan?->max_accounts ?? 3;

        return "Paket {$planName} sampai {$maxAccounts} akun. Hubungi admin untuk upgrade ke Pro.";
    }

    public function contentLimitMessage(Workspace $workspace): string
    {
        $planName = $workspace->plan?->name ?? 'Starter';
        $maxContents = $workspace->plan?->max_contents ?? 150;

        return "Paket {$planName} sampai {$maxContents} konten aktif. Hubungi admin untuk upgrade ke Pro.";
    }

    /**
     * @return array{used: int, limit: int|null}
     */
    public function accountUsage(Workspace $workspace): array
    {
        return [
            'used' => $this->activeAccountsCount($workspace),
            'limit' => $workspace->plan?->max_accounts,
        ];
    }

    /**
     * @return array{used: int, limit: int|null}
     */
    public function contentUsage(Workspace $workspace): array
    {
        return [
            'used' => $this->activeContentsCount($workspace),
            'limit' => $workspace->plan?->max_contents,
        ];
    }

    public function memberQuota(Workspace $workspace): int
    {
        $plan = $workspace->plan;
        if ($plan === null || ! $plan->can_add_members) {
            return 0;
        }

        return $plan->included_members + ($workspace->extra_member_packs * $plan->member_pack_size);
    }

    /**
     * @return array{whatsapp: string, email: string}
     */
    public function adminContact(): array
    {
        $settings = AppSetting::query()
            ->whereIn('key', ['contact_whatsapp', 'contact_email'])
            ->pluck('value', 'key');

        return [
            'whatsapp' => (string) ($settings->get('contact_whatsapp') ?? ''),
            'email' => (string) ($settings->get('contact_email') ?? ''),
        ];
    }
}

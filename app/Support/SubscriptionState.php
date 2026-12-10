<?php

namespace App\Support;

use App\Enums\WorkspaceStatus;
use App\Models\AppSetting;
use App\Models\SubscriptionPeriod;
use App\Models\Workspace;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;

class SubscriptionState
{
    public const STATUS_ACTIVE = 'active';

    public const STATUS_EXPIRING_SOON = 'expiring_soon';

    public const STATUS_GRACE = 'grace';

    public const STATUS_EXPIRED = 'expired';

    public const STATUS_SUSPENDED = 'suspended';

    /**
     * Evaluate the workspace subscription state from subscription_periods, workspace status, and app_settings.
     *
     * @return array{
     *     status: string,
     *     label: string,
     *     canWrite: bool,
     *     isReadOnly: bool,
     *     isSuspended: bool,
     *     isExpiringSoon: bool,
     *     isGrace: bool,
     *     endsOn: CarbonImmutable|null,
     *     daysRemaining: int|null
     * }
     */
    public function evaluate(Workspace $workspace, ?CarbonInterface $referenceDate = null): array
    {
        if ($workspace->status === WorkspaceStatus::Suspended) {
            return [
                'status' => self::STATUS_SUSPENDED,
                'label' => 'Nonaktif',
                'canWrite' => false,
                'isReadOnly' => true,
                'isSuspended' => true,
                'isExpiringSoon' => false,
                'isGrace' => false,
                'endsOn' => $workspace->expires_on ? CarbonImmutable::instance($workspace->expires_on) : null,
                'daysRemaining' => null,
            ];
        }

        $timezone = (string) config('app.timezone', 'Asia/Jakarta');
        $today = $referenceDate
            ? CarbonImmutable::instance($referenceDate)->setTimezone($timezone)->startOfDay()
            : CarbonImmutable::now($timezone)->startOfDay();

        $latestPeriodEnd = SubscriptionPeriod::query()
            ->where('workspace_id', $workspace->id)
            ->max('ends_on');

        $endsOn = $latestPeriodEnd !== null
            ? CarbonImmutable::parse((string) $latestPeriodEnd, $timezone)->startOfDay()
            : ($workspace->expires_on
                ? CarbonImmutable::instance($workspace->expires_on)->setTimezone($timezone)->startOfDay()
                : null);

        if ($endsOn === null) {
            return [
                'status' => self::STATUS_EXPIRED,
                'label' => 'Habis',
                'canWrite' => false,
                'isReadOnly' => true,
                'isSuspended' => false,
                'isExpiringSoon' => false,
                'isGrace' => false,
                'endsOn' => null,
                'daysRemaining' => null,
            ];
        }

        $settings = AppSetting::query()
            ->whereIn('key', ['grace_days', 'expiry_notice_days'])
            ->pluck('value', 'key');

        $daysRemaining = (int) $today->diffInDays($endsOn, false);
        $graceDays = max(0, (int) ($settings->get('grace_days') ?? '3'));
        $noticeDays = $this->parseNoticeDays((string) ($settings->get('expiry_notice_days') ?? '7,3,1,0'));
        $maxNoticeDay = $noticeDays !== [] ? max($noticeDays) : 7;

        if ($daysRemaining >= 0) {
            $expiringSoon = $daysRemaining <= $maxNoticeDay;

            return [
                'status' => $expiringSoon ? self::STATUS_EXPIRING_SOON : self::STATUS_ACTIVE,
                'label' => $expiringSoon ? 'Akan habis' : 'Aktif',
                'canWrite' => true,
                'isReadOnly' => false,
                'isSuspended' => false,
                'isExpiringSoon' => $expiringSoon,
                'isGrace' => false,
                'endsOn' => $endsOn,
                'daysRemaining' => $daysRemaining,
            ];
        }

        $daysPast = abs($daysRemaining);
        if ($daysPast <= $graceDays) {
            return [
                'status' => self::STATUS_GRACE,
                'label' => 'Masa tenggang',
                'canWrite' => true,
                'isReadOnly' => false,
                'isSuspended' => false,
                'isExpiringSoon' => false,
                'isGrace' => true,
                'endsOn' => $endsOn,
                'daysRemaining' => $daysRemaining,
            ];
        }

        return [
            'status' => self::STATUS_EXPIRED,
            'label' => 'Habis',
            'canWrite' => false,
            'isReadOnly' => true,
            'isSuspended' => false,
            'isExpiringSoon' => false,
            'isGrace' => false,
            'endsOn' => $endsOn,
            'daysRemaining' => $daysRemaining,
        ];
    }

    /**
     * @return list<int>
     */
    public function noticeDays(): array
    {
        return $this->parseNoticeDays((string) AppSetting::getValue('expiry_notice_days', '7,3,1,0'));
    }

    /**
     * @return list<int>
     */
    private function parseNoticeDays(string $raw): array
    {
        $parts = array_filter(array_map('trim', explode(',', $raw)), fn ($v) => is_numeric($v));

        return array_values(array_unique(array_map(fn ($v) => max(0, (int) $v), $parts)));
    }
}

<?php

namespace App\Console\Commands;

use App\Models\AppSetting;
use App\Models\Workspace;
use App\Notifications\SubscriptionExpiredNotification;
use App\Notifications\SubscriptionExpiringNotification;
use App\Support\SubscriptionState;
use Carbon\CarbonImmutable;
use Illuminate\Console\Command;

class SendSubscriptionNotifications extends Command
{
    protected $signature = 'planner:send-subscription-notifications';

    protected $description = 'Send daily subscription expiring and expired notifications to workspace owners';

    public function handle(SubscriptionState $subscriptionState): int
    {
        $noticeDays = $subscriptionState->noticeDays();
        $graceDays = max(0, (int) AppSetting::getValue('grace_days', '3'));
        $today = CarbonImmutable::now((string) config('app.timezone', 'Asia/Jakarta'))->toDateString();
        $sent = 0;

        $workspaces = Workspace::query()
            ->with(['plan', 'owner'])
            ->get();

        foreach ($workspaces as $workspace) {
            $owner = $workspace->owner;
            if ($owner === null || ! $owner->is_active) {
                continue;
            }

            $state = $subscriptionState->evaluate($workspace);
            $daysRemaining = $state['daysRemaining'];
            $endsOn = $state['endsOn']?->format('Y-m-d');

            if ($daysRemaining === null || $endsOn === null) {
                continue;
            }

            $planName = $workspace->plan?->name ?? 'Starter';

            if ($daysRemaining >= 0 && in_array($daysRemaining, $noticeDays, true)) {
                $alreadySent = $owner->notifications()
                    ->where('type', SubscriptionExpiringNotification::class)
                    ->whereDate('created_at', $today)
                    ->exists();

                if (! $alreadySent) {
                    $owner->notify(new SubscriptionExpiringNotification(
                        $workspace->id,
                        $planName,
                        $daysRemaining,
                        $endsOn,
                    ));
                    $sent++;
                }
            } elseif ($state['isGrace']) {
                $alreadySent = $owner->notifications()
                    ->where('type', SubscriptionExpiredNotification::class)
                    ->whereDate('created_at', $today)
                    ->exists();

                if (! $alreadySent) {
                    $owner->notify(new SubscriptionExpiredNotification(
                        $workspace->id,
                        $planName,
                        $endsOn,
                        $graceDays,
                    ));
                    $sent++;
                }
            }
        }

        $this->info("Pemberitahuan terkirim: {$sent}");

        return self::SUCCESS;
    }
}

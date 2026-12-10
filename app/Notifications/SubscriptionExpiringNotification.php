<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class SubscriptionExpiringNotification extends Notification
{
    use Queueable;

    public function __construct(
        private readonly int $workspaceId,
        private readonly string $planName,
        private readonly int $daysRemaining,
        private readonly string $endsOn,
    ) {}

    /**
     * @return list<string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * @return array<string, mixed>
     */
    public function toDatabase(object $notifiable): array
    {
        $when = $this->daysRemaining === 0
            ? 'berakhir hari ini'
            : "berakhir {$this->daysRemaining} hari lagi";

        return [
            'kind' => 'subscription_expiring',
            'workspace_id' => $this->workspaceId,
            'title' => "Paket {$this->planName} {$when}",
            'body' => "Masa aktif paket berakhir pada {$this->endsOn}. Hubungi admin untuk memperpanjang.",
            'days_remaining' => $this->daysRemaining,
            'ends_on' => $this->endsOn,
        ];
    }
}

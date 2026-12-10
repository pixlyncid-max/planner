<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class SubscriptionExpiredNotification extends Notification
{
    use Queueable;

    public function __construct(
        private readonly int $workspaceId,
        private readonly string $planName,
        private readonly string $endsOn,
        private readonly int $graceDays,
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
        return [
            'kind' => 'subscription_expired',
            'workspace_id' => $this->workspaceId,
            'title' => "Paket {$this->planName} telah berakhir",
            'body' => "Masa aktif berakhir pada {$this->endsOn}. Anda memiliki masa tenggang {$this->graceDays} hari sebelum masuk mode baca saja.",
            'ends_on' => $this->endsOn,
        ];
    }
}

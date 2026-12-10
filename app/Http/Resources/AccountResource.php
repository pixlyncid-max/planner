<?php

namespace App\Http\Resources;

use App\Models\Account;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Account
 */
class AccountResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'platform' => $this->platform->value,
            'platformLabel' => $this->platform->label(),
            'color' => $this->color,
            'weeklyTarget' => $this->weekly_target,
            'monthlyTarget' => $this->monthly_target,
            'weeklyCount' => (int) ($this->weekly_count ?? 0),
            'contentCount' => (int) ($this->contents_count ?? 0),
        ];
    }
}

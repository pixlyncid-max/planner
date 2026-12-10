<?php

namespace App\Features\Team\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin User
 */
class TeamMemberResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'isActive' => (bool) $this->is_active,
            'lastLoginAt' => $this->last_login_at?->toIso8601String(),
            'lastLoginLabel' => $this->last_login_at?->diffForHumans() ?? 'Belum pernah masuk',
        ];
    }
}

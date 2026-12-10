<?php

namespace App\Support;

class TenantContext
{
    private ?int $workspaceId = null;

    private bool $bypassed = false;

    public function set(?int $workspaceId): void
    {
        $this->workspaceId = $workspaceId;
    }

    public function id(): ?int
    {
        return $this->workspaceId;
    }

    public function bypass(bool $bypass = true): void
    {
        $this->bypassed = $bypass;
    }

    public function isBypassed(): bool
    {
        return $this->bypassed;
    }

    public function clear(): void
    {
        $this->workspaceId = null;
        $this->bypassed = false;
    }
}

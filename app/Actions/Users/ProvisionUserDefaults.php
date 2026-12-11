<?php

namespace App\Actions\Users;

use App\Features\Workspaces\Actions\CreateWorkspace;
use App\Models\Pillar;
use App\Models\User;

class ProvisionUserDefaults
{
    public function __construct(
        private readonly CreateWorkspace $createWorkspace,
    ) {}

    public function handle(User $user): void
    {
        if ($user->workspace_id === null) {
            return;
        }

        $defaultPillars = [
            'Promosi' => '#e8883a',
            'Edukasi' => '#4a86f0',
            'Portofolio' => '#9b6ee8',
            'Personal' => '#2fb5a8',
            'Tren' => '#d9b13b',
        ];

        foreach ($defaultPillars as $name => $color) {
            Pillar::withoutGlobalScope('workspace')->firstOrCreate(
                ['workspace_id' => $user->workspace_id, 'name' => $name],
                ['user_id' => $user->id, 'color' => $color],
            );
        }

        if ($user->workspace !== null) {
            $this->createWorkspace->seedDefaultTemplates($user->workspace);
        }
    }
}

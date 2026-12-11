<?php

namespace App\Features\ChecklistTemplates\Actions;

use App\Models\ChecklistTemplate;

class ArchiveChecklistTemplate
{
    public function handle(ChecklistTemplate $template): ChecklistTemplate
    {
        $template->update(['archived_at' => now()]);

        return $template;
    }
}

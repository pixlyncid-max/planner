<?php

namespace App\Features\Reports\Actions;

use App\Models\Report;

class DeleteReport
{
    public function handle(Report $report): void
    {
        $report->delete();
    }
}

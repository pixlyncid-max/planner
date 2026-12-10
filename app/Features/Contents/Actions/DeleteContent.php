<?php

namespace App\Features\Contents\Actions;

use App\Models\Content;

class DeleteContent
{
    public function handle(Content $content): void
    {
        $content->delete();
    }
}

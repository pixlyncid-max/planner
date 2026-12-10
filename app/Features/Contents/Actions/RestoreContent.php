<?php

namespace App\Features\Contents\Actions;

use App\Models\Content;

class RestoreContent
{
    public function handle(Content $content): Content
    {
        if ($content->trashed()) {
            $content->restore();
        }

        return $content;
    }
}

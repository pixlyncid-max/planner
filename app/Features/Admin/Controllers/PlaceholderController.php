<?php

namespace App\Features\Admin\Controllers;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

class PlaceholderController extends Controller
{
    public function show(string $tab, string $title, string $description): Response
    {
        return Inertia::render('Admin/Placeholder', [
            'activeTab' => $tab,
            'title' => $title,
            'description' => $description,
        ]);
    }
}

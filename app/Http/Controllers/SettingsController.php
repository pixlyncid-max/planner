<?php

namespace App\Http\Controllers;

use App\Enums\ContentFormat;
use App\Models\ChecklistTemplate;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    public function index(Request $request): Response
    {
        $templates = ChecklistTemplate::query()
            ->forUser($request->user()->id)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (ChecklistTemplate $template) => [
                'id' => $template->id,
                'format' => $template->format->value,
                'label' => $template->label,
                'sortOrder' => $template->sort_order,
            ])
            ->values();

        $formats = array_map(fn (ContentFormat $format) => [
            'id' => $format->value,
            'label' => $format->label(),
        ], ContentFormat::cases());

        return Inertia::render('Settings/Index', [
            'templates' => $templates,
            'formats' => $formats,
        ]);
    }
}

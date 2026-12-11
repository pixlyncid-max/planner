<?php

namespace App\Features\Settings\Controllers;

use App\Enums\ContentFormat;
use App\Enums\Platform;
use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\ChecklistTemplate;
use App\Models\Pillar;
use App\Support\Palette;
use App\Support\PlanLimits;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    public function index(Request $request, PlanLimits $planLimits): Response
    {
        $user = $request->user();
        $workspace = $user->workspace()->with('plan')->first();

        $accounts = Account::query()
            ->active()
            ->withCount('contents')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Account $account) => [
                'id' => $account->id,
                'name' => $account->name,
                'platform' => $account->platform->value,
                'platformLabel' => $account->platform->label(),
                'color' => $account->color,
                'weeklyTarget' => $account->weekly_target,
                'monthlyTarget' => $account->monthly_target,
                'contentCount' => (int) ($account->contents_count ?? 0),
            ])
            ->values();

        $pillars = Pillar::query()
            ->active()
            ->withCount('contents')
            ->orderBy('name')
            ->get()
            ->map(fn (Pillar $pillar) => [
                'id' => $pillar->id,
                'name' => $pillar->name,
                'color' => $pillar->color,
                'contentCount' => (int) ($pillar->contents_count ?? 0),
            ])
            ->values();

        $templates = ChecklistTemplate::query()
            ->active()
            ->withCount('items')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (ChecklistTemplate $template) => [
                'id' => $template->id,
                'name' => $template->name,
                'format' => $template->content_type?->value,
                'label' => $template->name,
                'itemsCount' => (int) ($template->items_count ?? 0),
                'sortOrder' => $template->sort_order,
            ])
            ->values();

        $formats = array_map(fn (ContentFormat $format) => [
            'id' => $format->value,
            'label' => $format->label(),
        ], ContentFormat::cases());

        $platforms = array_map(fn (Platform $platform) => [
            'id' => $platform->value,
            'label' => $platform->label(),
        ], Platform::cases());

        $accountUsage = $workspace
            ? $planLimits->accountUsage($workspace)
            : ['used' => 0, 'limit' => null];
        $contentUsage = $workspace
            ? $planLimits->contentUsage($workspace)
            : ['used' => 0, 'limit' => null];

        return Inertia::render('Settings/Index', [
            'accountsList' => $accounts,
            'pillarsList' => $pillars,
            'templates' => $templates,
            'formats' => $formats,
            'platforms' => $platforms,
            'palette' => Palette::ACCOUNT_COLORS,
            'planInfo' => [
                'name' => $workspace?->plan?->name ?? 'Starter',
                'cycleLabel' => $workspace?->billing_cycle?->label() ?? 'Bulanan',
                'expiresOn' => $workspace?->expires_on?->format('Y-m-d'),
                'accountsUsed' => $accountUsage['used'],
                'accountsLimit' => $accountUsage['limit'],
                'contentsUsed' => $contentUsage['used'],
                'contentsLimit' => $contentUsage['limit'],
                'canAddAccount' => $workspace ? $planLimits->canAddAccount($workspace) : false,
                'limitMessage' => $workspace ? $planLimits->accountLimitMessage($workspace) : '',
            ],
            'adminContact' => $planLimits->adminContact(),
            'isOwner' => $user->isOwner(),
        ]);
    }
}

<?php

namespace App\Features\Admin\SystemSettings\Controllers;

use App\Features\Admin\SystemSettings\Requests\UpdateSystemSettingsRequest;
use App\Http\Controllers\Controller;
use App\Models\AppSetting;
use App\Support\ActivityLogger;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class SystemSettingController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Settings/Index', [
            'settings' => [
                'expiry_notice_days' => AppSetting::getValue('expiry_notice_days', '7,3,1,0') ?? '7,3,1,0',
                'grace_days' => (int) (AppSetting::getValue('grace_days', '3') ?? '3'),
                'expiring_soon_days' => (int) (AppSetting::getValue('expiring_soon_days', '30') ?? '30'),
                'contact_whatsapp' => AppSetting::getValue('contact_whatsapp', '') ?? '',
                'contact_email' => AppSetting::getValue('contact_email', '') ?? '',
                'deletion_purge_days' => (int) (AppSetting::getValue('deletion_purge_days', '30') ?? '30'),
                'registration_enabled' => filter_var(
                    AppSetting::getValue('registration_enabled', '1') ?? '1',
                    FILTER_VALIDATE_BOOLEAN,
                ),
                'token_max_attempts' => (int) (AppSetting::getValue('token_max_attempts', '5') ?? '5'),
                'token_attempt_window_minutes' => (int) (AppSetting::getValue('token_attempt_window_minutes', '15') ?? '15'),
            ],
        ]);
    }

    public function update(UpdateSystemSettingsRequest $request, ActivityLogger $activityLogger): RedirectResponse
    {
        $validated = $request->validated();
        $adminId = $request->user()?->id;

        foreach ($validated as $key => $value) {
            if (is_bool($value)) {
                $stringValue = $value ? '1' : '0';
            } else {
                $stringValue = $value !== null ? (string) $value : null;
            }

            AppSetting::query()->updateOrCreate(
                ['key' => $key],
                [
                    'value' => $stringValue,
                    'updated_by' => $adminId,
                    'updated_at' => now(),
                ],
            );
        }

        AppSetting::clearCache();

        $activityLogger->log(
            workspaceId: null,
            actor: $request->user(),
            event: 'settings.updated',
            description: 'Pengaturan sistem diperbarui',
            subjectType: 'app_setting',
        );

        return back()->with('success', 'Pengaturan sistem disimpan.');
    }
}

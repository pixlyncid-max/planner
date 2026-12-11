<?php

use App\Features\Accounts\Controllers\AccountController as FeatureAccountController;
use App\Features\Admin\ActivityLog\Controllers\ActivityLogController as AdminActivityLogController;
use App\Features\Admin\Announcements\Controllers\AnnouncementController as AdminAnnouncementController;
use App\Features\Admin\BusinessSummary\Controllers\SummaryController as AdminSummaryController;
use App\Features\Admin\Coupons\Controllers\CouponController as AdminCouponController;
use App\Features\Admin\Impersonation\Controllers\ImpersonationController;
use App\Features\Admin\Payments\Controllers\PaymentController as AdminPaymentController;
use App\Features\Admin\Plans\Controllers\PlanController as AdminPlanController;
use App\Features\Admin\SystemSettings\Controllers\SystemSettingController as AdminSystemSettingController;
use App\Features\Admin\Tokens\Controllers\TokenController as AdminTokenController;
use App\Features\Auth\Controllers\AuthenticatedSessionController;
use App\Features\Auth\Controllers\PasswordResetController;
use App\Features\Auth\Controllers\RegisterController;
use App\Features\Calendar\Controllers\CalendarController;
use App\Features\ChecklistTemplates\Controllers\ChecklistTemplateController as FeatureChecklistTemplateController;
use App\Features\Contents\Controllers\ContentController as FeatureContentController;
use App\Features\Dashboard\Controllers\DashboardController;
use App\Features\Notifications\Controllers\NotificationController;
use App\Features\Pillars\Controllers\PillarController as FeaturePillarController;
use App\Features\Reports\Controllers\ReportController;
use App\Features\Settings\Controllers\ProfileController;
use App\Features\Settings\Controllers\SettingsController as FeatureSettingsController;
use App\Features\Tasks\Controllers\TaskController;
use App\Features\Team\Controllers\TeamController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\ChecklistItemController;
use App\Http\Controllers\ChecklistTemplateController;
use App\Http\Controllers\DataController;
use App\Http\Controllers\PillarController;
use App\Http\Controllers\ThemePreferenceController;
use App\Http\Middleware\EnsureActiveSubscription;
use App\Http\Middleware\EnsureAdmin;
use App\Http\Middleware\EnsurePasswordChanged;
use App\Http\Middleware\EnsurePlannerUser;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::redirect('/', '/konten');
Route::view('/offline', 'offline')->name('offline');

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store'])->name('login.store');

    Route::get('/daftar', [RegisterController::class, 'create'])->name('register.create');
    Route::post('/daftar/cek-kode', [RegisterController::class, 'checkCode'])->name('register.check-code');
    Route::post('/daftar/ganti-kode', [RegisterController::class, 'clearCode'])->name('register.clear-code');
    Route::get('/daftar/cek-username', [RegisterController::class, 'checkUsername'])->name('register.check-username');
    Route::post('/daftar', [RegisterController::class, 'store'])->name('register.store');

    Route::get('/lupa-sandi', [PasswordResetController::class, 'create'])->name('password.request');
    Route::post('/lupa-sandi', [PasswordResetController::class, 'store'])->name('password.email');
    Route::get('/reset-sandi/{token}', [PasswordResetController::class, 'edit'])->name('password.reset');
    Route::post('/reset-sandi', [PasswordResetController::class, 'update'])->name('password.update');
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');
    Route::post('/impersonate/stop', [ImpersonationController::class, 'stop'])->name('impersonate.stop');
    Route::patch('/tema', [ThemePreferenceController::class, 'update'])->name('theme.update');
    Route::patch('/efek', [ThemePreferenceController::class, 'update'])->name('effects.update');
    Route::get('/ganti-sandi', [ProfileController::class, 'editForcedPassword'])->name('password.force.edit');
    Route::post('/ganti-sandi', [ProfileController::class, 'updateForcedPassword'])->name('password.force.update');

    Route::middleware(EnsureAdmin::class)->prefix('admin')->name('admin.')->group(function () {
        Route::get('/users', [AdminUserController::class, 'index'])->name('users.index');
        Route::post('/users', [AdminUserController::class, 'store'])->name('users.store');
        Route::put('/users/{user}', [AdminUserController::class, 'update'])->name('users.update');
        Route::post('/users/{user}/reset-password', [AdminUserController::class, 'resetPassword'])->name('users.reset-password');
        Route::post('/users/{user}/impersonate', [ImpersonationController::class, 'start'])->name('users.impersonate');
        Route::post('/users/{user}/renew', [AdminUserController::class, 'renew'])->name('users.renew');
        Route::post('/users/{user}/toggle-active', [AdminUserController::class, 'toggleActive'])->name('users.toggle-active');
        Route::delete('/users/{user}', [AdminUserController::class, 'destroy'])->name('users.destroy');

        Route::get('/tokens', [AdminTokenController::class, 'index'])->name('tokens.index');
        Route::post('/tokens', [AdminTokenController::class, 'store'])->name('tokens.store');
        Route::post('/tokens/{token}/revoke', [AdminTokenController::class, 'revoke'])->name('tokens.revoke');
        Route::get('/tokens/batch/{batchRef}/csv', [AdminTokenController::class, 'exportBatch'])->name('tokens.export-batch');

        Route::get('/payments', [AdminPaymentController::class, 'index'])->name('payments.index');
        Route::post('/workspaces/{workspace}/payments', [AdminPaymentController::class, 'store'])->name('payments.store');
        Route::post('/payments/{payment}/void', [AdminPaymentController::class, 'void'])->name('payments.void');
        Route::get('/payments/{payment}/proof', [AdminPaymentController::class, 'proof'])->name('payments.proof');

        Route::get('/plans', [AdminPlanController::class, 'index'])->name('plans.index');
        Route::put('/plans/{plan}', [AdminPlanController::class, 'update'])->name('plans.update');

        Route::get('/coupons', [AdminCouponController::class, 'index'])->name('coupons.index');
        Route::post('/coupons', [AdminCouponController::class, 'store'])->name('coupons.store');
        Route::put('/coupons/{coupon}', [AdminCouponController::class, 'update'])->name('coupons.update');
        Route::delete('/coupons/{coupon}', [AdminCouponController::class, 'destroy'])->name('coupons.destroy');
        Route::post('/coupons/apply', [AdminCouponController::class, 'apply'])->name('coupons.apply');

        Route::get('/summary', [AdminSummaryController::class, 'index'])->name('summary.index');

        Route::get('/announcements', [AdminAnnouncementController::class, 'index'])->name('announcements.index');
        Route::post('/announcements', [AdminAnnouncementController::class, 'store'])->name('announcements.store');
        Route::put('/announcements/{announcement}', [AdminAnnouncementController::class, 'update'])->name('announcements.update');
        Route::delete('/announcements/{announcement}', [AdminAnnouncementController::class, 'destroy'])->name('announcements.destroy');

        Route::get('/activity-logs', [AdminActivityLogController::class, 'index'])->name('activity-logs.index');
        Route::get('/activity-logs/{workspace}', [AdminActivityLogController::class, 'show'])->name('activity-logs.show');

        Route::get('/settings', [AdminSystemSettingController::class, 'index'])->name('settings.index');
        Route::put('/settings', [AdminSystemSettingController::class, 'update'])->name('settings.update');
        Route::post('/settings/android-apk', [AdminSystemSettingController::class, 'uploadApk'])->name('settings.android-apk.upload');
        Route::delete('/settings/android-apk', [AdminSystemSettingController::class, 'deleteApk'])->name('settings.android-apk.delete');
    });

    Route::middleware([EnsurePlannerUser::class, EnsurePasswordChanged::class])->group(function () {
        // Read & export routes remain accessible even in read-only (expired subscription) mode.
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
        Route::get('/calendar', [CalendarController::class, 'index'])->name('calendar.index');
        Route::get('/tugas', [TaskController::class, 'index'])->name('tasks.index');
        Route::get('/report', [ReportController::class, 'index'])->name('reports.index');
        Route::get('/pemberitahuan', [NotificationController::class, 'index'])->name('notifications.index');
        Route::post('/pengumuman/{announcement}/baca', [NotificationController::class, 'markAnnouncementRead'])->name('announcements.read');
        Route::get('/tim', [TeamController::class, 'index'])->name('team.index');
        Route::get('/konten', [FeatureContentController::class, 'index'])->name('content.index');
        Route::get('/akun', [FeatureAccountController::class, 'index'])->name('accounts.index');
        Route::get('/pilar-konten', [FeaturePillarController::class, 'index'])->name('pillars.manage');
        Route::get('/template', [FeatureChecklistTemplateController::class, 'index'])->name('templates.index');
        Route::get('/pilar', [PillarController::class, 'index'])->name('pillars.index');
        Route::get('/pengaturan', [FeatureSettingsController::class, 'index'])->name('settings.index');
        Route::get('/data/export/json', [DataController::class, 'exportJson'])->name('data.export.json');
        Route::get('/data/export/csv', [DataController::class, 'exportCsv'])->name('data.export.csv');
        Route::get('/download/android', [DataController::class, 'downloadAndroid'])->name('download.android');

        Route::middleware(EnsureActiveSubscription::class)->group(function () {
            Route::post('/contents', [FeatureContentController::class, 'store'])->name('contents.store');
            Route::put('/contents/{content}', [FeatureContentController::class, 'update'])->name('contents.update');
            Route::patch('/contents/{content}/move', [FeatureContentController::class, 'move'])->name('contents.move');
            Route::patch('/contents/{content}/reschedule', [FeatureContentController::class, 'reschedule'])->name('contents.reschedule');
            Route::delete('/contents/{content}', [FeatureContentController::class, 'destroy'])->name('contents.destroy');
            Route::post('/contents/{contentId}/restore', [FeatureContentController::class, 'restore'])->name('contents.restore');
            Route::post('/contents/{content}/duplicate', [FeatureContentController::class, 'duplicate'])->name('contents.duplicate');

            Route::post('/contents/{content}/checklist', [ChecklistItemController::class, 'store'])->name('contents.checklist.store');
            Route::patch('/contents/{content}/checklist/reorder', [ChecklistItemController::class, 'reorder'])->name('contents.checklist.reorder');
            Route::patch('/contents/{content}/checklist/{checklistItem}', [ChecklistItemController::class, 'update'])->name('contents.checklist.update');
            Route::delete('/contents/{content}/checklist/{checklistItem}', [ChecklistItemController::class, 'destroy'])->name('contents.checklist.destroy');

            Route::post('/data/import/preview', [DataController::class, 'previewImport'])->name('data.import.preview');
            Route::post('/data/import', [DataController::class, 'import'])->name('data.import');

            Route::post('/checklist-templates', [ChecklistTemplateController::class, 'store'])->name('checklist-templates.store');
            Route::patch('/checklist-templates/reorder', [ChecklistTemplateController::class, 'reorder'])->name('checklist-templates.reorder');
            Route::patch('/checklist-templates/{checklistTemplate}', [ChecklistTemplateController::class, 'update'])->name('checklist-templates.update');
            Route::delete('/checklist-templates/{checklistTemplate}', [ChecklistTemplateController::class, 'destroy'])->name('checklist-templates.destroy');

            Route::post('/template-checklist', [FeatureChecklistTemplateController::class, 'store'])->name('templates.store');
            Route::put('/template-checklist/{template}', [FeatureChecklistTemplateController::class, 'update'])->name('templates.update');
            Route::post('/template-checklist/{template}/duplicate', [FeatureChecklistTemplateController::class, 'duplicate'])->name('templates.duplicate');
            Route::post('/template-checklist/{template}/archive', [FeatureChecklistTemplateController::class, 'archive'])->name('templates.archive');

            Route::put('/pengaturan/profil', [ProfileController::class, 'update'])->name('profile.update');
            Route::put('/pengaturan/sandi', [ProfileController::class, 'updatePassword'])->name('profile.password.update');

            Route::post('/pillars', [FeaturePillarController::class, 'store'])->name('pillars.store');
            Route::put('/pillars/{pillar}', [FeaturePillarController::class, 'update'])->name('pillars.update');
            Route::post('/pillars/{pillar}/archive', [FeaturePillarController::class, 'archive'])->name('pillars.archive');

            Route::post('/accounts', [FeatureAccountController::class, 'store'])->name('accounts.store');
            Route::put('/accounts/{account}', [FeatureAccountController::class, 'update'])->name('accounts.update');
            Route::post('/accounts/{account}/archive', [FeatureAccountController::class, 'archive'])->name('accounts.archive');

            Route::post('/reports', [ReportController::class, 'store'])->name('reports.store');
            Route::put('/reports/{report}', [ReportController::class, 'update'])->name('reports.update');
            Route::delete('/reports/{report}', [ReportController::class, 'destroy'])->name('reports.destroy');

            Route::post('/tasks', [TaskController::class, 'store'])->name('tasks.store');
            Route::post('/tasks/from-template', [TaskController::class, 'applyTemplate'])->name('tasks.from-template');
            Route::put('/tasks/{task}', [TaskController::class, 'update'])->name('tasks.update');
            Route::patch('/tasks/{task}/toggle-done', [TaskController::class, 'toggleDone'])->name('tasks.toggle-done');
            Route::delete('/tasks/{task}', [TaskController::class, 'destroy'])->name('tasks.destroy');

            Route::post('/pemberitahuan/baca-semua', [NotificationController::class, 'markAllRead'])->name('notifications.read-all');
            Route::post('/pemberitahuan/{id}/baca', [NotificationController::class, 'markRead'])->name('notifications.read');

            Route::post('/team', [TeamController::class, 'store'])->name('team.store');
            Route::put('/team/{member}', [TeamController::class, 'update'])->name('team.update');
            Route::post('/team/{member}/reset-password', [TeamController::class, 'resetPassword'])->name('team.reset-password');
            Route::post('/team/{member}/toggle-active', [TeamController::class, 'toggleActive'])->name('team.toggle-active');
            Route::delete('/team/{member}', [TeamController::class, 'destroy'])->name('team.destroy');
        });
    });
});

if (app()->environment('local')) {
    Route::get('/dev/style', function () {
        return Inertia::render('Dev/StyleGuide');
    })->name('dev.style');
}

<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\ChecklistItemController;
use App\Http\Controllers\ChecklistTemplateController;
use App\Http\Controllers\ContentController;
use App\Http\Controllers\DataController;
use App\Http\Controllers\PillarController;
use App\Http\Controllers\SettingsController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::redirect('/', '/konten');

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store'])->name('login.store');
});

Route::middleware('auth')->group(function () {
    Route::get('/konten', [ContentController::class, 'index'])->name('content.index');
    Route::post('/contents', [ContentController::class, 'store'])->name('contents.store');
    Route::put('/contents/{content}', [ContentController::class, 'update'])->name('contents.update');
    Route::patch('/contents/{content}/move', [ContentController::class, 'move'])->name('contents.move');
    Route::patch('/contents/{content}/reschedule', [ContentController::class, 'reschedule'])->name('contents.reschedule');
    Route::delete('/contents/{content}', [ContentController::class, 'destroy'])->name('contents.destroy');
    Route::post('/contents/{content}/duplicate', [ContentController::class, 'duplicate'])->name('contents.duplicate');

    Route::post('/contents/{content}/checklist', [ChecklistItemController::class, 'store'])->name('contents.checklist.store');
    Route::patch('/contents/{content}/checklist/reorder', [ChecklistItemController::class, 'reorder'])->name('contents.checklist.reorder');
    Route::patch('/contents/{content}/checklist/{checklistItem}', [ChecklistItemController::class, 'update'])->name('contents.checklist.update');
    Route::delete('/contents/{content}/checklist/{checklistItem}', [ChecklistItemController::class, 'destroy'])->name('contents.checklist.destroy');

    Route::get('/pengaturan', [SettingsController::class, 'index'])->name('settings.index');
    Route::get('/data/export/json', [DataController::class, 'exportJson'])->name('data.export.json');
    Route::get('/data/export/csv', [DataController::class, 'exportCsv'])->name('data.export.csv');
    Route::post('/data/import/preview', [DataController::class, 'previewImport'])->name('data.import.preview');
    Route::post('/data/import', [DataController::class, 'import'])->name('data.import');
    Route::post('/checklist-templates', [ChecklistTemplateController::class, 'store'])->name('checklist-templates.store');
    Route::patch('/checklist-templates/reorder', [ChecklistTemplateController::class, 'reorder'])->name('checklist-templates.reorder');
    Route::patch('/checklist-templates/{checklistTemplate}', [ChecklistTemplateController::class, 'update'])->name('checklist-templates.update');
    Route::delete('/checklist-templates/{checklistTemplate}', [ChecklistTemplateController::class, 'destroy'])->name('checklist-templates.destroy');

    Route::get('/pilar', [PillarController::class, 'index'])->name('pillars.index');
    Route::post('/pillars', [PillarController::class, 'store'])->name('pillars.store');

    Route::post('/accounts', [AccountController::class, 'store'])->name('accounts.store');
    Route::put('/accounts/{account}', [AccountController::class, 'update'])->name('accounts.update');
    Route::post('/accounts/{account}/archive', [AccountController::class, 'archive'])->name('accounts.archive');

    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');
});

if (app()->environment('local')) {
    Route::get('/dev/style', function () {
        return Inertia::render('Dev/StyleGuide');
    })->name('dev.style');
}

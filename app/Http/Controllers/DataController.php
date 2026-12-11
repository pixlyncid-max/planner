<?php

namespace App\Http\Controllers;

use App\Http\Requests\ImportDataRequest;
use App\Models\AppSetting;
use App\Services\DataImporter;
use App\Services\WorkspaceExporter;
use App\Support\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DataController extends Controller
{
    public function exportJson(Request $request, WorkspaceExporter $exporter, ActivityLogger $activityLogger): Response
    {
        $user = $request->user();
        abort_unless($user !== null && $user->isOwner(), 403, 'Hanya pemilik workspace yang dapat mengekspor data.');

        $filename = 'content-planner-'.now()->format('Y-m-d').'.json';
        $json = json_encode(
            $exporter->exportJsonArray($user->workspace_id),
            JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE,
        );

        $this->recordLastExport();

        $activityLogger->log(
            workspaceId: $user->workspace_id,
            actor: $user,
            event: 'data.exported',
            description: 'Ekspor data JSON',
            properties: ['format' => 'json'],
        );

        return response((string) $json, 200, [
            'Content-Type' => 'application/json; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ]);
    }

    public function exportCsv(Request $request, WorkspaceExporter $exporter, ActivityLogger $activityLogger): Response
    {
        $user = $request->user();
        abort_unless($user !== null && $user->isOwner(), 403, 'Hanya pemilik workspace yang dapat mengekspor data.');

        $rawAccountId = $request->query('akun');
        $accountId = is_numeric($rawAccountId) ? (int) $rawAccountId : null;
        $filename = 'content-planner-'.now()->format('Y-m-d').'.csv';

        $activityLogger->log(
            workspaceId: $user->workspace_id,
            actor: $user,
            event: 'data.exported',
            description: 'Ekspor data CSV',
            properties: ['format' => 'csv', 'account_id' => $accountId],
        );

        return response($exporter->exportCsv($accountId, $user->workspace_id), 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ]);
    }

    public function previewImport(ImportDataRequest $request, DataImporter $importer): JsonResponse
    {
        $rawJson = (string) $request->file('file')->get();

        return response()->json([
            'counts' => $importer->preview($rawJson),
        ]);
    }

    public function import(ImportDataRequest $request, DataImporter $importer): RedirectResponse
    {
        $rawJson = (string) $request->file('file')->get();
        $mode = (string) $request->input('mode', 'merge');

        $importer->import($rawJson, $mode, $request->user()->workspace_id);

        return back()->with('success', 'Data berhasil diimpor.');
    }

    public function downloadAndroid(): StreamedResponse|RedirectResponse
    {
        $path = AppSetting::getValue('android_apk_path');
        if ($path === null || $path === '' || ! Storage::disk('local')->exists($path)) {
            return back()->with('error', 'Aplikasi Android belum tersedia untuk diunduh.');
        }

        return Storage::disk('local')->download(
            $path,
            'ContentPlanner.apk',
            ['Content-Type' => 'application/vnd.android.package-archive'],
        );
    }

    private function recordLastExport(): void
    {
        $directory = storage_path('app/backups');
        File::ensureDirectoryExists($directory);
        File::put($directory.DIRECTORY_SEPARATOR.'.last-export', now()->toIso8601String());
    }
}

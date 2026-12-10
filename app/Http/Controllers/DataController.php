<?php

namespace App\Http\Controllers;

use App\Http\Requests\ImportDataRequest;
use App\Services\DataExporter;
use App\Services\DataImporter;
use App\Support\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\File;

class DataController extends Controller
{
    public function exportJson(Request $request, DataExporter $exporter, ActivityLogger $activityLogger): Response
    {
        $filename = 'content-planner-'.now()->format('Y-m-d').'.json';
        $json = json_encode(
            $exporter->exportJsonArray($request->user()->workspace_id),
            JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE,
        );

        $this->recordLastExport();

        $activityLogger->log(
            workspaceId: $request->user()?->workspace_id,
            actor: $request->user(),
            event: 'data.exported',
            description: 'Ekspor data JSON',
            properties: ['format' => 'json'],
        );

        return response((string) $json, 200, [
            'Content-Type' => 'application/json; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ]);
    }

    public function exportCsv(Request $request, DataExporter $exporter, ActivityLogger $activityLogger): Response
    {
        $rawAccountId = $request->query('akun');
        $accountId = is_numeric($rawAccountId) ? (int) $rawAccountId : null;
        $filename = 'content-planner-'.now()->format('Y-m-d').'.csv';

        $activityLogger->log(
            workspaceId: $request->user()?->workspace_id,
            actor: $request->user(),
            event: 'data.exported',
            description: 'Ekspor data CSV',
            properties: ['format' => 'csv', 'account_id' => $accountId],
        );

        return response($exporter->exportCsv($accountId, $request->user()->workspace_id), 200, [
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
        $mode = (string) $request->validated('mode', 'merge');

        $importer->import($rawJson, $mode, $request->user()->id);

        return back()->with('success', 'Data diimpor');
    }

    private function recordLastExport(): void
    {
        $dir = storage_path('app/backups');
        File::ensureDirectoryExists($dir);
        File::put($dir.'/.last-export', now()->toIso8601String());
    }
}

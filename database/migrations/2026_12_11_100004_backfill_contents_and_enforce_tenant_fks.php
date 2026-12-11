<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('contents', 'publish_at') && Schema::hasColumn('contents', 'publish_date')) {
            $rows = DB::table('contents')
                ->whereNull('publish_date')
                ->whereNotNull('publish_at')
                ->get(['id', 'publish_at']);

            foreach ($rows as $row) {
                $dt = \Carbon\CarbonImmutable::parse((string) $row->publish_at);
                DB::table('contents')
                    ->where('id', $row->id)
                    ->update([
                        'publish_date' => $dt->toDateString(),
                        'publish_time' => $dt->format('H:i:s'),
                    ]);
            }
        }

        if (Schema::hasColumn('contents', 'format') && Schema::hasColumn('contents', 'content_type')) {
            DB::table('contents')
                ->whereNull('content_type')
                ->whereNotNull('format')
                ->update(['content_type' => DB::raw('format')]);
        }
    }

    public function down(): void
    {
        // Data backfill only; no destructive rollback needed.
    }
};

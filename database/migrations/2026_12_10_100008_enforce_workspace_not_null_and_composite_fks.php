<?php

use App\Services\LegacyWorkspaceMigrator;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        app(LegacyWorkspaceMigrator::class)->run();

        if (DB::getDriverName() === 'sqlite') {
            return;
        }

        // Enforce NOT NULL workspace_id on tenant tables after legacy backfill
        DB::statement('ALTER TABLE accounts MODIFY workspace_id BIGINT UNSIGNED NOT NULL');
        DB::statement('ALTER TABLE pillars MODIFY workspace_id BIGINT UNSIGNED NOT NULL');
        DB::statement('ALTER TABLE contents MODIFY workspace_id BIGINT UNSIGNED NOT NULL');

        // Composite tenant-enforcing foreign keys (database.md section 2.4)
        Schema::table('contents', function (Blueprint $table) {
            $table->foreign(['workspace_id', 'account_id'], 'fk_contents_account_ws')
                ->references(['workspace_id', 'id'])
                ->on('accounts')
                ->restrictOnDelete();
        });

        Schema::table('reports', function (Blueprint $table) {
            $table->foreign(['workspace_id', 'account_id'], 'fk_reports_account_ws')
                ->references(['workspace_id', 'id'])
                ->on('accounts')
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            return;
        }

        Schema::table('reports', function (Blueprint $table) {
            $table->dropForeign('fk_reports_account_ws');
        });

        Schema::table('contents', function (Blueprint $table) {
            $table->dropForeign('fk_contents_account_ws');
        });

        DB::statement('ALTER TABLE contents MODIFY workspace_id BIGINT UNSIGNED NULL');
        DB::statement('ALTER TABLE pillars MODIFY workspace_id BIGINT UNSIGNED NULL');
        DB::statement('ALTER TABLE accounts MODIFY workspace_id BIGINT UNSIGNED NULL');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('contents', function (Blueprint $table): void {
            $table->string('platform', 20)->nullable()->after('account_id');
        });

        DB::statement('
            UPDATE contents
            SET platform = (SELECT platform FROM accounts WHERE accounts.id = contents.account_id)
            WHERE platform IS NULL
        ');
    }

    public function down(): void
    {
        Schema::table('contents', function (Blueprint $table): void {
            $table->dropColumn('platform');
        });
    }
};

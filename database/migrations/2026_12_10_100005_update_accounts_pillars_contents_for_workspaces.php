<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('accounts', function (Blueprint $table) {
            $table->foreignId('workspace_id')
                ->nullable()
                ->after('id')
                ->constrained('workspaces')
                ->cascadeOnDelete();
            $table->unsignedSmallInteger('monthly_target')->default(0)->after('weekly_target');

            $table->unique(['workspace_id', 'name', 'platform'], 'uq_accounts_ws_name_platform');
            $table->unique(['workspace_id', 'id'], 'uq_accounts_ws_id');
            $table->index(['workspace_id', 'archived_at'], 'idx_accounts_ws_archived');
        });

        Schema::table('pillars', function (Blueprint $table) {
            $table->foreignId('workspace_id')
                ->nullable()
                ->after('id')
                ->constrained('workspaces')
                ->cascadeOnDelete();

            $table->unique(['workspace_id', 'name'], 'uq_pillars_ws_name');
            $table->unique(['workspace_id', 'id'], 'uq_pillars_ws_id');
        });

        Schema::table('contents', function (Blueprint $table) {
            $table->foreignId('workspace_id')
                ->nullable()
                ->after('id')
                ->constrained('workspaces')
                ->cascadeOnDelete();
            $table->string('content_type', 12)->nullable()->after('format');
            $table->date('publish_date')->nullable()->after('status');
            $table->time('publish_time')->nullable()->after('publish_date');
            $table->string('reference_url', 500)->nullable()->after('publish_time');
            $table->string('brief_url', 500)->nullable()->after('reference_url');
            $table->string('design_url', 500)->nullable()->after('brief_url');
            $table->string('hook_text', 300)->nullable()->after('design_url');
            $table->text('body_copy')->nullable()->after('hook_text');
            $table->foreignId('created_by')
                ->nullable()
                ->after('board_position')
                ->constrained('users')
                ->nullOnDelete();
            $table->foreignId('updated_by')
                ->nullable()
                ->after('created_by')
                ->constrained('users')
                ->nullOnDelete();
            $table->softDeletes();

            $table->unique(['workspace_id', 'id'], 'uq_contents_ws_id');
            $table->index(['workspace_id', 'status', 'board_position'], 'idx_contents_ws_status_pos');
            $table->index(['workspace_id', 'publish_date'], 'idx_contents_ws_publish_date');
            $table->index(['workspace_id', 'account_id', 'publish_date'], 'idx_contents_ws_acc_date');
            $table->index(['workspace_id', 'pillar_id'], 'idx_contents_ws_pillar');
            $table->index(['workspace_id', 'deleted_at'], 'idx_contents_ws_deleted');
        });
    }

    public function down(): void
    {
        Schema::table('contents', function (Blueprint $table) {
            $table->dropIndex('idx_contents_ws_deleted');
            $table->dropIndex('idx_contents_ws_pillar');
            $table->dropIndex('idx_contents_ws_acc_date');
            $table->dropIndex('idx_contents_ws_publish_date');
            $table->dropIndex('idx_contents_ws_status_pos');
            $table->dropUnique('uq_contents_ws_id');
            $table->dropSoftDeletes();
            $table->dropConstrainedForeignId('updated_by');
            $table->dropConstrainedForeignId('created_by');
            $table->dropColumn([
                'content_type',
                'publish_date',
                'publish_time',
                'reference_url',
                'brief_url',
                'design_url',
                'hook_text',
                'body_copy',
            ]);
            $table->dropConstrainedForeignId('workspace_id');
        });

        Schema::table('pillars', function (Blueprint $table) {
            $table->dropUnique('uq_pillars_ws_id');
            $table->dropUnique('uq_pillars_ws_name');
            $table->dropConstrainedForeignId('workspace_id');
        });

        Schema::table('accounts', function (Blueprint $table) {
            $table->dropIndex('idx_accounts_ws_archived');
            $table->dropUnique('uq_accounts_ws_id');
            $table->dropUnique('uq_accounts_ws_name_platform');
            $table->dropColumn('monthly_target');
            $table->dropConstrainedForeignId('workspace_id');
        });
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::rename('checklist_templates', 'checklist_templates_legacy');

        Schema::create('checklist_templates', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('workspace_id')->constrained('workspaces')->cascadeOnDelete();
            $table->string('name', 80);
            $table->string('description', 255)->nullable();
            $table->string('content_type', 12)->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamp('archived_at')->nullable();
            $table->timestamps();

            $table->unique(['workspace_id', 'name'], 'uq_checklist_templates_ws_name');
            $table->unique(['workspace_id', 'id'], 'uq_checklist_templates_ws_id');
        });

        Schema::create('checklist_template_items', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('workspace_id')->constrained('workspaces')->cascadeOnDelete();
            $table->foreignId('template_id')->constrained('checklist_templates')->cascadeOnDelete();
            $table->string('title', 160);
            $table->smallInteger('start_offset_days')->default(0);
            $table->smallInteger('end_offset_days')->default(0);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['workspace_id', 'template_id', 'sort_order'], 'idx_template_items_ws_tpl_sort');
        });

        if (DB::getDriverName() !== 'sqlite') {
            DB::statement('ALTER TABLE checklist_template_items ADD CONSTRAINT chk_template_items_offsets CHECK (end_offset_days >= start_offset_days)');
            DB::statement('ALTER TABLE checklist_template_items ADD CONSTRAINT fk_template_items_template_ws FOREIGN KEY (workspace_id, template_id) REFERENCES checklist_templates (workspace_id, id) ON DELETE CASCADE');
        }

        // Migrate any legacy template rows into grouped templates + items
        if (Schema::hasTable('checklist_templates_legacy')) {
            $legacyRows = DB::table('checklist_templates_legacy as ct')
                ->join('users as u', 'u.id', '=', 'ct.user_id')
                ->whereNotNull('u.workspace_id')
                ->orderBy('u.workspace_id')
                ->orderBy('ct.format')
                ->orderBy('ct.sort_order')
                ->get(['u.workspace_id', 'ct.format', 'ct.label', 'ct.sort_order']);

            $grouped = $legacyRows->groupBy(fn ($r) => $r->workspace_id.'|'.$r->format);
            $tplSort = [];

            foreach ($grouped as $key => $items) {
                [$wsId, $format] = explode('|', (string) $key, 2);
                $workspaceId = (int) $wsId;
                $tplSort[$workspaceId] = ($tplSort[$workspaceId] ?? 0) + 1;

                $templateId = DB::table('checklist_templates')->insertGetId([
                    'workspace_id' => $workspaceId,
                    'name' => ucfirst($format),
                    'description' => null,
                    'content_type' => $format,
                    'sort_order' => $tplSort[$workspaceId],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                foreach ($items as $idx => $item) {
                    DB::table('checklist_template_items')->insert([
                        'workspace_id' => $workspaceId,
                        'template_id' => $templateId,
                        'title' => $item->label,
                        'start_offset_days' => -1,
                        'end_offset_days' => 0,
                        'sort_order' => $idx + 1,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }

            Schema::drop('checklist_templates_legacy');
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() !== 'sqlite') {
            DB::statement('ALTER TABLE checklist_template_items DROP FOREIGN KEY fk_template_items_template_ws');
            DB::statement('ALTER TABLE checklist_template_items DROP CHECK chk_template_items_offsets');
        }

        Schema::dropIfExists('checklist_template_items');
        Schema::dropIfExists('checklist_templates');

        Schema::create('checklist_templates', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->cascadeOnDelete();
            $table->string('format');
            $table->string('label', 160);
            $table->unsignedInteger('sort_order')->default(0);

            $table->index(['user_id', 'format']);
        });
    }
};

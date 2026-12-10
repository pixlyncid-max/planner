<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('announcements', function (Blueprint $table) {
            $table->id();
            $table->string('title', 150);
            $table->text('body');
            $table->string('level', 10)->default('info');
            $table->string('target', 10)->default('all');
            $table->foreignId('target_plan_id')->nullable()->constrained('plans')->nullOnDelete();
            $table->foreignId('target_workspace_id')->nullable()->constrained('workspaces')->cascadeOnDelete();
            $table->dateTime('starts_at');
            $table->dateTime('ends_at')->nullable();
            $table->boolean('is_active')->default(true);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['is_active', 'starts_at', 'ends_at'], 'idx_announcements_active_window');
        });

        Schema::create('announcement_reads', function (Blueprint $table) {
            $table->foreignId('announcement_id')->constrained('announcements')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->dateTime('read_at');

            $table->primary(['announcement_id', 'user_id']);
        });

        Schema::create('impersonation_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('admin_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('target_user_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('workspace_id')->constrained('workspaces')->restrictOnDelete();
            $table->string('reason', 255);
            $table->string('mode', 10)->default('view_only');
            $table->dateTime('started_at');
            $table->dateTime('ended_at')->nullable();
            $table->string('ended_by', 10)->nullable();
            $table->string('ip', 45)->nullable();

            $table->index(['admin_id', 'started_at'], 'idx_imp_admin_started');
            $table->index(['workspace_id', 'started_at'], 'idx_imp_ws_started');
        });

        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('workspace_id')->nullable();
            $table->unsignedBigInteger('user_id')->nullable();
            $table->unsignedBigInteger('impersonator_id')->nullable();
            $table->string('event', 60);
            $table->string('subject_type', 60)->nullable();
            $table->unsignedBigInteger('subject_id')->nullable();
            $table->string('description', 255);
            $table->json('properties')->nullable();
            $table->string('ip', 45)->nullable();
            $table->string('user_agent', 255)->nullable();
            $table->dateTime('created_at');

            $table->index(['workspace_id', 'created_at'], 'idx_act_ws_created');
            $table->index(['event', 'created_at'], 'idx_act_event_created');
            $table->index(['user_id', 'created_at'], 'idx_act_user_created');
        });

        Schema::create('app_settings', function (Blueprint $table) {
            $table->string('key', 60)->primary();
            $table->text('value')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('updated_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('app_settings');
        Schema::dropIfExists('activity_logs');
        Schema::dropIfExists('impersonation_logs');
        Schema::dropIfExists('announcement_reads');
        Schema::dropIfExists('announcements');
    }
};

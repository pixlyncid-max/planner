<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('workspace_id')->constrained('workspaces')->cascadeOnDelete();
            $table->string('title', 160);
            $table->text('description')->nullable();
            $table->string('status', 12)->default('not_started');
            $table->date('start_date');
            $table->date('end_date');
            $table->foreignId('account_id')->nullable()->constrained('accounts')->nullOnDelete();
            $table->foreignId('content_id')->nullable()->constrained('contents')->nullOnDelete();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->dateTime('completed_at')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['workspace_id', 'status', 'end_date'], 'idx_tasks_ws_status_end');
            $table->index(['workspace_id', 'assigned_to'], 'idx_tasks_ws_assigned');
            $table->index(['workspace_id', 'account_id'], 'idx_tasks_ws_account');
        });

        Schema::create('reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('workspace_id')->constrained('workspaces')->cascadeOnDelete();
            $table->foreignId('account_id')->constrained('accounts')->restrictOnDelete();
            $table->foreignId('content_id')->nullable()->unique()->constrained('contents')->nullOnDelete();
            $table->foreignId('pillar_id')->nullable()->constrained('pillars')->nullOnDelete();
            $table->string('title', 160);
            $table->date('posted_date');
            $table->text('evaluation')->nullable();
            $table->unsignedInteger('impressions')->nullable();
            $table->unsignedInteger('reach')->nullable();
            $table->unsignedInteger('views')->nullable();
            $table->unsignedInteger('likes')->nullable();
            $table->unsignedInteger('comments')->nullable();
            $table->unsignedInteger('shares')->nullable();
            $table->unsignedInteger('saves')->nullable();
            $table->unsignedInteger('link_clicks')->nullable();
            $table->integer('follower_gain')->nullable();
            $table->decimal('engagement_rate', 6, 2)->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['workspace_id', 'posted_date'], 'idx_reports_ws_posted');
            $table->index(['workspace_id', 'account_id', 'posted_date'], 'idx_reports_ws_acc_posted');
            $table->index(['workspace_id', 'engagement_rate'], 'idx_reports_ws_er');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reports');
        Schema::dropIfExists('tasks');
    }
};

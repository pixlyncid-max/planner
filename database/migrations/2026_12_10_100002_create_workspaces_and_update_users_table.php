<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('workspaces', function (Blueprint $table): void {
            $table->id();
            $table->string('name', 120);
            $table->foreignId('plan_id')->constrained('plans')->restrictOnDelete();
            $table->string('billing_cycle', 10);
            $table->unsignedTinyInteger('extra_member_packs')->default(0);
            $table->string('status', 12)->default('active');
            $table->date('expires_on')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->softDeletes();
            $table->timestamps();

            $table->index(['status', 'expires_on']);
            $table->index('plan_id');
            $table->index('deleted_at');
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->foreignId('workspace_id')->nullable()->after('id')->constrained('workspaces')->cascadeOnDelete();
            $table->boolean('must_change_password')->default(true)->after('is_active');
            $table->string('theme_preference', 10)->default('system')->after('must_change_password');
            $table->dateTime('last_login_at')->nullable()->after('theme_preference');
            $table->string('last_login_ip', 45)->nullable()->after('last_login_at');
            $table->softDeletes();

            $table->index(['workspace_id', 'role']);
            $table->index(['workspace_id', 'is_active']);
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropIndex(['workspace_id', 'role']);
            $table->dropIndex(['workspace_id', 'is_active']);
            $table->dropSoftDeletes();
            $table->dropColumn(['must_change_password', 'theme_preference', 'last_login_at', 'last_login_ip']);
            $table->dropConstrainedForeignId('workspace_id');
        });

        Schema::dropIfExists('workspaces');
    }
};

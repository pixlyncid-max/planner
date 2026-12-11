<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('registration_tokens', function (Blueprint $table): void {
            $table->id();
            $table->string('code', 20)->unique();
            $table->foreignId('plan_id')->constrained('plans')->restrictOnDelete();
            $table->string('billing_cycle', 10);
            $table->unsignedTinyInteger('quantity')->default(1);
            $table->unsignedSmallInteger('months');
            $table->unsignedTinyInteger('extra_member_packs')->default(0);
            $table->string('label', 120)->nullable();
            $table->string('batch_ref', 40)->nullable();
            $table->date('valid_until')->nullable();
            $table->string('status', 10)->default('available');
            $table->dateTime('redeemed_at')->nullable();
            $table->foreignId('redeemed_by')->nullable()->unique()->constrained('users')->nullOnDelete();
            $table->foreignId('workspace_id')->nullable()->unique()->constrained('workspaces')->nullOnDelete();
            $table->dateTime('revoked_at')->nullable();
            $table->foreignId('revoked_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('revoke_reason', 255)->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['status', 'valid_until'], 'idx_reg_tokens_status_valid');
            $table->index('plan_id', 'idx_reg_tokens_plan');
            $table->index('batch_ref', 'idx_reg_tokens_batch');
        });

        Schema::table('payments', function (Blueprint $table): void {
            $table->unsignedBigInteger('workspace_id')->nullable()->change();
            $table->foreignId('registration_token_id')
                ->nullable()
                ->after('coupon_id')
                ->constrained('registration_tokens')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('registration_token_id');
            $table->unsignedBigInteger('workspace_id')->nullable(false)->change();
        });

        Schema::dropIfExists('registration_tokens');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('workspace_id')->constrained('workspaces')->restrictOnDelete();
            $table->foreignId('plan_id')->constrained('plans')->restrictOnDelete();
            $table->string('billing_cycle', 10);
            $table->unsignedTinyInteger('quantity')->default(1);
            $table->unsignedSmallInteger('months');
            $table->unsignedBigInteger('base_amount');
            $table->unsignedTinyInteger('member_packs')->default(0);
            $table->unsignedBigInteger('member_amount')->default(0);
            $table->unsignedBigInteger('discount_amount')->default(0);
            $table->unsignedBigInteger('coupon_id')->nullable();
            $table->unsignedBigInteger('total_amount');
            $table->boolean('is_complimentary')->default(false);
            $table->string('method', 10);
            $table->dateTime('paid_at');
            $table->string('status', 8)->default('paid');
            $table->string('note', 255)->nullable();
            $table->string('proof_path', 255)->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->dateTime('voided_at')->nullable();
            $table->foreignId('voided_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('void_reason', 255)->nullable();
            $table->timestamps();

            $table->index(['status', 'paid_at']);
            $table->index(['workspace_id', 'paid_at']);
        });

        Schema::create('subscription_periods', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('workspace_id')->constrained('workspaces')->cascadeOnDelete();
            $table->foreignId('plan_id')->constrained('plans')->restrictOnDelete();
            $table->string('billing_cycle', 10);
            $table->unsignedTinyInteger('months');
            $table->date('starts_on');
            $table->date('ends_on');
            $table->foreignId('payment_id')->nullable()->constrained('payments')->nullOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('created_at')->nullable();

            $table->index(['workspace_id', 'ends_on']);
            $table->index('ends_on');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subscription_periods');
        Schema::dropIfExists('payments');
    }
};

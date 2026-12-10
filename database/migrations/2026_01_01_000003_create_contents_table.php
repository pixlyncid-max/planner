<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('contents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('account_id')->constrained('accounts')->restrictOnDelete();
            $table->foreignId('pillar_id')->nullable()->constrained('pillars')->nullOnDelete();
            $table->string('title', 160);
            $table->string('format');
            $table->string('status');
            $table->dateTime('publish_at')->nullable();
            $table->text('caption')->nullable();
            $table->text('production_notes')->nullable();
            $table->string('asset_url', 500)->nullable();
            $table->unsignedInteger('board_position')->default(0);
            $table->timestamps();

            $table->index(['status', 'board_position']);
            $table->index(['account_id', 'publish_at']);
            $table->index('publish_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contents');
    }
};

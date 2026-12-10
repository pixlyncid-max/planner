<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('user')->after('password');
            $table->string('subscription_plan')->nullable()->after('role');
            $table->timestamp('subscription_ends_at')->nullable()->after('subscription_plan');
            $table->boolean('is_active')->default(true)->after('subscription_ends_at');

            $table->index('role');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['role']);
            $table->dropColumn(['role', 'subscription_plan', 'subscription_ends_at', 'is_active']);
        });
    }
};

<?php

use App\Support\UsernameGenerator;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('username', 30)->nullable()->after('name');
            $table->string('effects_preference', 8)->default('full')->after('theme_preference');
        });

        $generator = new UsernameGenerator();
        $users = DB::table('users')->orderBy('id')->get(['id', 'email', 'username']);

        foreach ($users as $user) {
            if ($user->username !== null && $user->username !== '') {
                continue;
            }

            DB::table('users')
                ->where('id', $user->id)
                ->update([
                    'username' => $generator->fromEmail((string) $user->email, (int) $user->id),
                ]);
        }

        Schema::table('users', function (Blueprint $table): void {
            $table->string('username', 30)->nullable(false)->unique()->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropUnique(['username']);
            $table->dropColumn(['username', 'effects_preference']);
        });
    }
};

<?php

namespace App\Features\Auth\Controllers;

use App\Http\Controllers\Controller;
use App\Models\AppSetting;
use App\Models\User;
use App\Support\ActivityLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PasswordResetController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/ForgotPassword', [
            'smtpConfigured' => $this->isSmtpConfigured(),
            'adminContact' => [
                'whatsapp' => AppSetting::getValue('contact_whatsapp', ''),
                'email' => AppSetting::getValue('contact_email', ''),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'identifier' => ['required', 'string', 'max:190'],
        ], [
            'identifier.required' => 'Masukkan email atau username.',
        ]);

        if (! $this->isSmtpConfigured()) {
            return back()->withErrors([
                'identifier' => 'Pengiriman email belum tersedia. Hubungi admin untuk mereset kata sandi.',
            ]);
        }

        $identifier = mb_strtolower(trim((string) $validated['identifier']));
        $user = User::query()
            ->whereRaw('LOWER(email) = ?', [$identifier])
            ->orWhereRaw('LOWER(username) = ?', [$identifier])
            ->first();

        if ($user !== null) {
            Password::broker()->sendResetLink(['email' => $user->email]);
        }

        return back()->with(
            'status',
            'Jika akun ditemukan, tautan reset sudah dikirim ke email terdaftar.',
        );
    }

    public function edit(Request $request, string $token): Response
    {
        return Inertia::render('Auth/ResetPassword', [
            'token' => $token,
            'email' => (string) $request->query('email', ''),
        ]);
    }

    public function update(Request $request, ActivityLogger $activityLogger): RedirectResponse
    {
        $validated = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ], [
            'email.required' => 'Masukkan alamat email.',
            'email.email' => 'Format email tidak valid.',
            'password.required' => 'Masukkan kata sandi baru.',
            'password.min' => 'Kata sandi minimal 8 karakter.',
            'password.confirmed' => 'Konfirmasi kata sandi tidak cocok.',
        ]);

        $status = Password::broker()->reset(
            $validated,
            function (User $user, string $password) use ($activityLogger): void {
                $user->forceFill([
                    'password' => Hash::make($password),
                    'must_change_password' => false,
                    'remember_token' => Str::random(60),
                ])->save();

                $activityLogger->log(
                    workspaceId: $user->workspace_id,
                    actor: $user,
                    event: 'auth.password_reset',
                    description: "Pengguna {$user->email} mereset kata sandi",
                    subjectType: 'user',
                    subjectId: $user->id,
                );
            },
        );

        if ($status !== Password::PASSWORD_RESET) {
            return back()->withErrors([
                'email' => 'Tautan reset tidak valid atau sudah kedaluwarsa.',
            ]);
        }

        return redirect()->route('login')->with('status', 'Kata sandi berhasil direset. Silakan masuk.');
    }

    private function isSmtpConfigured(): bool
    {
        if (app()->runningUnitTests()) {
            return true;
        }

        $mailer = (string) config('mail.default', 'log');
        if ($mailer === 'log' || $mailer === 'array') {
            return false;
        }

        $host = (string) config('mail.mailers.smtp.host', '');

        return $host !== '' && $host !== '127.0.0.1' && $host !== 'localhost';
    }
}

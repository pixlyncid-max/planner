<?php

namespace App\Features\Auth\Controllers;

use App\Features\Auth\Actions\CheckRedeemCode;
use App\Features\Auth\Actions\RedeemRegistrationToken;
use App\Features\Auth\Requests\CheckRedeemCodeRequest;
use App\Features\Auth\Requests\RegisterAccountRequest;
use App\Http\Controllers\Controller;
use App\Models\AppSetting;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisterController extends Controller
{
    private const SESSION_KEY = 'redeem_token';

    public function create(Request $request): Response
    {
        $registrationEnabled = AppSetting::getValue('registration_enabled', '1') === '1';
        $sessionToken = $request->session()->get(self::SESSION_KEY);

        if (is_array($sessionToken) && (int) ($sessionToken['expires_at'] ?? 0) < now()->timestamp) {
            $request->session()->forget(self::SESSION_KEY);
            $sessionToken = null;
        }

        return Inertia::render('Auth/Register', [
            'registrationEnabled' => $registrationEnabled,
            'verifiedToken' => is_array($sessionToken) ? ($sessionToken['summary_data'] ?? null) : null,
            'adminContact' => [
                'whatsapp' => AppSetting::getValue('contact_whatsapp', ''),
                'email' => AppSetting::getValue('contact_email', ''),
            ],
        ]);
    }

    public function checkCode(CheckRedeemCodeRequest $request, CheckRedeemCode $action): RedirectResponse
    {
        $summary = $action->handle(
            (string) $request->validated('code'),
            (string) $request->ip(),
        );

        $request->session()->put(self::SESSION_KEY, [
            'token_id' => $summary['token_id'],
            'expires_at' => now()->addMinutes(15)->timestamp,
            'summary_data' => [
                'code' => $summary['code'],
                'summary' => $summary['summary'],
                'planName' => $summary['plan_name'],
                'billingCycleLabel' => $summary['billing_cycle_label'],
                'months' => $summary['months'],
            ],
        ]);

        return back();
    }

    public function clearCode(Request $request): RedirectResponse
    {
        $request->session()->forget(self::SESSION_KEY);

        return back();
    }

    public function checkUsername(Request $request): JsonResponse
    {
        $raw = mb_strtolower(trim((string) $request->query('username', '')));

        if (strlen($raw) < 3 || strlen($raw) > 30 || preg_match('/^[a-z0-9._]+$/', $raw) !== 1) {
            return response()->json([
                'available' => false,
                'message' => 'Gunakan 3–30 karakter: huruf kecil, angka, titik, atau garis bawah.',
            ]);
        }

        $exists = User::query()->whereRaw('LOWER(username) = ?', [$raw])->exists();

        return response()->json([
            'available' => ! $exists,
            'message' => $exists ? 'Username sudah dipakai.' : 'Username tersedia.',
        ]);
    }

    public function store(RegisterAccountRequest $request, RedeemRegistrationToken $action): RedirectResponse
    {
        $sessionToken = $request->session()->get(self::SESSION_KEY);

        if (! is_array($sessionToken) || (int) ($sessionToken['expires_at'] ?? 0) < now()->timestamp) {
            $request->session()->forget(self::SESSION_KEY);

            throw ValidationException::withMessages([
                'code' => CheckRedeemCode::UNIFORM_ERROR,
            ]);
        }

        try {
            $user = $action->handle((int) $sessionToken['token_id'], $request->validated());
        } catch (ValidationException $e) {
            $request->session()->forget(self::SESSION_KEY);
            throw $e;
        }

        $request->session()->forget(self::SESSION_KEY);
        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->route('dashboard')->with('registered', true);
    }
}

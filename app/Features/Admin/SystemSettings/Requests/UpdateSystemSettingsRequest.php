<?php

namespace App\Features\Admin\SystemSettings\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSystemSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'expiry_notice_days' => ['required', 'string', 'max:50', 'regex:/^\d+(\s*,\s*\d+)*$/'],
            'grace_days' => ['required', 'integer', 'min:0', 'max:30'],
            'expiring_soon_days' => ['required', 'integer', 'min:1', 'max:90'],
            'contact_whatsapp' => ['nullable', 'string', 'max:30'],
            'contact_email' => ['nullable', 'email', 'max:120'],
            'deletion_purge_days' => ['required', 'integer', 'min:1', 'max:365'],
            'registration_enabled' => ['required', 'boolean'],
            'token_max_attempts' => ['required', 'integer', 'min:1', 'max:50'],
            'token_attempt_window_minutes' => ['required', 'integer', 'min:1', 'max:120'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'expiry_notice_days.required' => 'Hari pemberitahuan wajib diisi.',
            'expiry_notice_days.regex' => 'Format harus berupa angka dipisahkan koma, misalnya 7,3,1,0.',
            'grace_days.min' => 'Masa tenggang minimal 0 hari.',
            'expiring_soon_days.min' => 'Ambang akan habis minimal 1 hari.',
            'contact_email.email' => 'Format email kontak tidak valid.',
            'deletion_purge_days.min' => 'Masa simpan hapus permanen minimal 1 hari.',
        ];
    }
}

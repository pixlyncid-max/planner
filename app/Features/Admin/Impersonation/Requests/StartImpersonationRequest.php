<?php

namespace App\Features\Admin\Impersonation\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StartImpersonationRequest extends FormRequest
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
            'reason' => ['required', 'string', 'min:10', 'max:255'],
            'mode' => ['required', Rule::in(['read_only', 'can_edit'])],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'reason.required' => 'Alasan impersonate wajib diisi.',
            'reason.min' => 'Alasan impersonate minimal 10 karakter.',
            'mode.required' => 'Pilih mode impersonate.',
            'mode.in' => 'Mode impersonate tidak valid.',
        ];
    }
}

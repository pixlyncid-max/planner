<?php

namespace App\Features\Settings\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ForcePasswordChangeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'password.required' => 'Masukkan sandi baru.',
            'password.min' => 'Sandi baru minimal 8 karakter.',
            'password.confirmed' => 'Konfirmasi sandi baru tidak cocok.',
        ];
    }
}

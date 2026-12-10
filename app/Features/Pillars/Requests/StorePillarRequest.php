<?php

namespace App\Features\Pillars\Requests;

use App\Support\Palette;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePillarRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->workspace_id !== null;
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'name' => [
                'required',
                'string',
                'max:60',
                Rule::unique('pillars', 'name')->where('workspace_id', $this->user()->workspace_id),
            ],
            'color' => ['required', 'string', Rule::in(Palette::ACCOUNT_COLORS)],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Masukkan nama pilar.',
            'name.max' => 'Nama pilar maksimal 60 karakter.',
            'name.unique' => 'Nama pilar sudah digunakan.',
            'color.required' => 'Pilih warna pilar.',
            'color.in' => 'Pilih warna dari palet yang tersedia.',
        ];
    }
}

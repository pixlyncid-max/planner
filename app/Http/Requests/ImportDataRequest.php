<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ImportDataRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'file' => ['required', 'file', 'mimes:json,txt', 'max:10240'],
            'mode' => ['sometimes', 'required', Rule::in(['merge', 'replace'])],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'file.required' => 'Pilih file JSON untuk diimpor.',
            'file.file' => 'Unggahan harus berupa file yang valid.',
            'file.mimes' => 'File harus berformat JSON.',
            'mode.in' => 'Mode impor tidak valid.',
        ];
    }
}

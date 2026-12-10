<?php

namespace App\Http\Requests;

use App\Enums\ContentStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class MoveContentRequest extends FormRequest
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
            'status' => ['required', Rule::enum(ContentStatus::class)],
            'board_position' => ['required', 'integer', 'min:1'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'status.required' => 'Pilih status tujuan.',
            'status.Illuminate\Validation\Rules\Enum' => 'Status tujuan tidak valid.',
            'board_position.required' => 'Posisi kartu harus diisi.',
            'board_position.integer' => 'Posisi kartu harus berupa angka.',
            'board_position.min' => 'Posisi kartu minimal 1.',
        ];
    }
}

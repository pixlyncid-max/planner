<?php

namespace App\Features\Contents\Requests;

use App\Enums\ContentStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class MoveContentRequest extends FormRequest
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
            'status' => ['required', Rule::enum(ContentStatus::class)],
            'board_position' => ['required', 'integer', 'min:1'],
        ];
    }
}

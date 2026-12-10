<?php

namespace App\Features\Pillars\Requests;

use App\Models\Pillar;
use App\Support\Palette;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePillarRequest extends FormRequest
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
        /** @var Pillar $pillar */
        $pillar = $this->route('pillar');

        return [
            'name' => [
                'required',
                'string',
                'max:60',
                Rule::unique('pillars', 'name')
                    ->where('workspace_id', $this->user()->workspace_id)
                    ->ignore($pillar->id),
            ],
            'color' => ['required', 'string', Rule::in(Palette::ACCOUNT_COLORS)],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return (new StorePillarRequest)->messages();
    }
}

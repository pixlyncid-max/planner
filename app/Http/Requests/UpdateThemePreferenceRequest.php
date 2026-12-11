<?php

namespace App\Http\Requests;

use App\Enums\EffectsPreference;
use App\Enums\ThemePreference;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateThemePreferenceRequest extends FormRequest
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
            'theme_preference' => ['sometimes', 'required_without:effects_preference', Rule::enum(ThemePreference::class)],
            'effects_preference' => ['sometimes', 'required_without:theme_preference', Rule::enum(EffectsPreference::class)],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'theme_preference.required_without' => 'Pilih tema tampilan atau mode efek visual.',
            'effects_preference.required_without' => 'Pilih tema tampilan atau mode efek visual.',
        ];
    }
}

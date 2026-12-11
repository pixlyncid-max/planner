<?php

namespace App\Features\Accounts\Requests;

use App\Enums\Platform;
use App\Support\Palette;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAccountRequest extends FormRequest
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
        $workspaceId = $this->user()->workspace_id;

        return [
            'name' => [
                'required',
                'string',
                'max:80',
                Rule::unique('accounts', 'name')
                    ->where('workspace_id', $workspaceId)
                    ->where('platform', (string) ($this->input('platform') ?: 'instagram')),
            ],
            'platform' => ['nullable', Rule::enum(Platform::class)],
            'color' => ['required', 'string', Rule::in(Palette::ACCOUNT_COLORS)],
            'weekly_target' => ['required', 'integer', 'min:0', 'max:30'],
            'monthly_target' => ['nullable', 'integer', 'min:0', 'max:200'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Masukkan nama akun.',
            'name.max' => 'Nama akun maksimal 80 karakter.',
            'name.unique' => 'Akun dengan nama dan platform ini sudah ada.',
            'platform.required' => 'Pilih platform akun.',
            'platform.Illuminate\Validation\Rules\Enum' => 'Platform tidak valid.',
            'color.required' => 'Pilih warna akun.',
            'color.in' => 'Pilih warna dari palet yang tersedia.',
            'weekly_target.required' => 'Masukkan target mingguan.',
            'weekly_target.integer' => 'Target mingguan harus berupa angka.',
            'weekly_target.min' => 'Target mingguan minimal 0.',
            'weekly_target.max' => 'Target mingguan maksimal 30.',
            'monthly_target.integer' => 'Target bulanan harus berupa angka.',
            'monthly_target.min' => 'Target bulanan minimal 0.',
            'monthly_target.max' => 'Target bulanan maksimal 200.',
        ];
    }
}

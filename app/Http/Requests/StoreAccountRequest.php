<?php

namespace App\Http\Requests;

use App\Enums\Platform;
use App\Support\Palette;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAccountRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:80'],
            'platform' => ['required', Rule::enum(Platform::class)],
            'color' => ['required', 'string', Rule::in(Palette::ACCOUNT_COLORS)],
            'weekly_target' => ['required', 'integer', 'min:0', 'max:30'],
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
            'platform.required' => 'Pilih platform akun.',
            'platform.Illuminate\Validation\Rules\Enum' => 'Platform tidak valid.',
            'color.required' => 'Pilih warna akun.',
            'color.in' => 'Pilih warna dari palet yang tersedia.',
            'weekly_target.required' => 'Masukkan target mingguan.',
            'weekly_target.integer' => 'Target mingguan harus berupa angka.',
            'weekly_target.min' => 'Target mingguan minimal 0.',
            'weekly_target.max' => 'Target mingguan maksimal 30.',
        ];
    }
}

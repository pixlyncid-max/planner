<?php

namespace App\Http\Requests;

use App\Enums\ContentFormat;
use App\Enums\ContentStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreContentRequest extends FormRequest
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
            'title' => ['required', 'string', 'max:160'],
            'account_id' => [
                'required',
                'integer',
                Rule::exists('accounts', 'id')
                    ->where('workspace_id', $this->user()->workspace_id)
                    ->whereNull('archived_at'),
            ],
            'pillar_id' => [
                'nullable',
                'integer',
                Rule::exists('pillars', 'id')
                    ->where('workspace_id', $this->user()->workspace_id)
                    ->whereNull('archived_at'),
            ],
            'format' => ['required', Rule::enum(ContentFormat::class)],
            'status' => ['required', Rule::enum(ContentStatus::class)],
            'publish_at' => ['nullable', 'date'],
            'caption' => ['nullable', 'string'],
            'production_notes' => ['nullable', 'string'],
            'asset_url' => ['nullable', 'url:http,https', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'Masukkan judul konten.',
            'title.max' => 'Judul konten maksimal 160 karakter.',
            'account_id.required' => 'Pilih akun untuk konten ini.',
            'account_id.exists' => 'Akun tidak ditemukan atau sudah diarsipkan.',
            'pillar_id.exists' => 'Pilar tidak ditemukan atau sudah diarsipkan.',
            'format.required' => 'Pilih format konten.',
            'format.Illuminate\Validation\Rules\Enum' => 'Format konten tidak valid.',
            'status.required' => 'Pilih status konten.',
            'status.Illuminate\Validation\Rules\Enum' => 'Status konten tidak valid.',
            'publish_at.date' => 'Format tanggal tayang tidak valid.',
            'asset_url.url' => 'Link tidak valid. Awali dengan https://.',
            'asset_url.max' => 'Link aset maksimal 500 karakter.',
        ];
    }
}

<?php

namespace App\Features\Contents\Requests;

use App\Enums\ContentFormat;
use App\Enums\ContentStatus;
use App\Enums\ContentType;
use App\Enums\Platform;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreContentRequest extends FormRequest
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
            'title' => ['required', 'string', 'max:160'],
            'account_id' => [
                'required',
                'integer',
                Rule::exists('accounts', 'id')
                    ->where('workspace_id', $workspaceId)
                    ->whereNull('archived_at'),
            ],
            'platform' => ['nullable', Rule::enum(Platform::class)],
            'pillar_id' => [
                'nullable',
                'integer',
                Rule::exists('pillars', 'id')
                    ->where('workspace_id', $workspaceId)
                    ->whereNull('archived_at'),
            ],
            'format' => ['required_without:content_type', Rule::enum(ContentFormat::class)],
            'content_type' => ['nullable', Rule::enum(ContentType::class)],
            'status' => ['required', Rule::enum(ContentStatus::class)],
            'publish_at' => ['nullable', 'date'],
            'publish_date' => ['nullable', 'date'],
            'reference_url' => ['nullable', 'url:http,https', 'max:500'],
            'brief_url' => ['nullable', 'url:http,https', 'max:500'],
            'design_url' => ['nullable', 'url:http,https', 'max:500'],
            'asset_url' => ['nullable', 'url:http,https', 'max:500'],
            'hook_text' => ['nullable', 'string', 'max:300'],
            'body_copy' => ['nullable', 'string'],
            'caption' => ['nullable', 'string'],
            'production_notes' => ['nullable', 'string'],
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
            'format.required_without' => 'Pilih tipe konten.',
            'status.required' => 'Pilih status konten.',
            'publish_at.date' => 'Format tanggal tayang tidak valid.',
            'publish_date.date' => 'Format tanggal tayang tidak valid.',
            'reference_url.url' => 'Link tidak valid. Awali dengan https://.',
            'reference_url.max' => 'Link referensi maksimal 500 karakter.',
            'brief_url.url' => 'Link tidak valid. Awali dengan https://.',
            'brief_url.max' => 'Link brief maksimal 500 karakter.',
            'design_url.url' => 'Link tidak valid. Awali dengan https://.',
            'design_url.max' => 'Link design maksimal 500 karakter.',
            'asset_url.url' => 'Link tidak valid. Awali dengan https://.',
            'asset_url.max' => 'Link aset maksimal 500 karakter.',
            'hook_text.max' => 'Hook / teks cover maksimal 300 karakter.',
        ];
    }
}

<?php

namespace App\Features\Reports\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreReportRequest extends FormRequest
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
            'posted_date' => ['required', 'date'],
            'title' => ['required', 'string', 'max:160'],
            'account_id' => [
                'required',
                'integer',
                Rule::exists('accounts', 'id')
                    ->where('workspace_id', $workspaceId)
                    ->whereNull('archived_at'),
            ],
            'content_id' => [
                'nullable',
                'integer',
                Rule::exists('contents', 'id')
                    ->where('workspace_id', $workspaceId)
                    ->whereNull('deleted_at'),
            ],
            'pillar_id' => [
                'nullable',
                'integer',
                Rule::exists('pillars', 'id')
                    ->where('workspace_id', $workspaceId)
                    ->whereNull('archived_at'),
            ],
            'evaluation' => ['nullable', 'string'],
            'impressions' => ['nullable', 'integer', 'min:0'],
            'reach' => ['nullable', 'integer', 'min:0'],
            'views' => ['nullable', 'integer', 'min:0'],
            'likes' => ['nullable', 'integer', 'min:0'],
            'comments' => ['nullable', 'integer', 'min:0'],
            'shares' => ['nullable', 'integer', 'min:0'],
            'saves' => ['nullable', 'integer', 'min:0'],
            'link_clicks' => ['nullable', 'integer', 'min:0'],
            'follower_gain' => ['nullable', 'integer'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'posted_date.required' => 'Pilih tanggal upload.',
            'posted_date.date' => 'Format tanggal upload tidak valid.',
            'title.required' => 'Masukkan judul konten.',
            'title.max' => 'Judul maksimal 160 karakter.',
            'account_id.required' => 'Pilih akun untuk report ini.',
            'account_id.exists' => 'Akun tidak ditemukan.',
            'content_id.exists' => 'Konten tidak ditemukan.',
            'pillar_id.exists' => 'Pilar tidak ditemukan.',
        ];
    }
}

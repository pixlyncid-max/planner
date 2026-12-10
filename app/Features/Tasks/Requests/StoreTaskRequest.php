<?php

namespace App\Features\Tasks\Requests;

use App\Enums\TaskStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTaskRequest extends FormRequest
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
            'description' => ['nullable', 'string'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'status' => ['required', Rule::enum(TaskStatus::class)],
            'account_id' => [
                'nullable',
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
            'assigned_to' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')
                    ->where('workspace_id', $workspaceId)
                    ->where('is_active', true)
                    ->whereNull('deleted_at'),
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'Masukkan judul tugas.',
            'title.max' => 'Judul tugas maksimal 160 karakter.',
            'start_date.required' => 'Pilih tanggal mulai.',
            'start_date.date' => 'Format tanggal mulai tidak valid.',
            'end_date.required' => 'Pilih tanggal selesai.',
            'end_date.date' => 'Format tanggal selesai tidak valid.',
            'end_date.after_or_equal' => 'Tanggal selesai tidak boleh sebelum tanggal mulai.',
            'status.required' => 'Pilih status tugas.',
            'account_id.exists' => 'Akun tidak ditemukan.',
            'content_id.exists' => 'Konten tidak ditemukan.',
            'assigned_to.exists' => 'Penanggung jawab tidak ditemukan di workspace ini.',
        ];
    }
}

<?php

namespace App\Features\Admin\Announcements\Requests;

use App\Enums\AnnouncementLevel;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAnnouncementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:150'],
            'body' => ['required', 'string', 'max:2000'],
            'level' => ['required', Rule::enum(AnnouncementLevel::class)],
            'target' => ['required', Rule::in(['all', 'plan', 'workspace'])],
            'target_plan_id' => [
                'nullable',
                'integer',
                'exists:plans,id',
                Rule::requiredIf($this->input('target') === 'plan'),
            ],
            'target_workspace_id' => [
                'nullable',
                'integer',
                'exists:workspaces,id',
                Rule::requiredIf($this->input('target') === 'workspace'),
            ],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'is_active' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'Judul pengumuman wajib diisi.',
            'body.required' => 'Isi pengumuman wajib diisi.',
            'target_plan_id.required' => 'Pilih paket tujuan pengumuman.',
            'target_workspace_id.required' => 'Pilih pelanggan tujuan pengumuman.',
            'ends_at.after_or_equal' => 'Tanggal selesai harus sama atau setelah tanggal mulai.',
        ];
    }
}

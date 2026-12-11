<?php

namespace App\Features\ChecklistTemplates\Requests;

use App\Enums\ContentType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class SaveChecklistTemplateRequest extends FormRequest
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
        $template = $this->route('template');
        $workspaceId = $this->user()?->workspace_id;

        return [
            'name' => [
                'required',
                'string',
                'max:80',
                Rule::unique('checklist_templates', 'name')
                    ->where('workspace_id', $workspaceId)
                    ->ignore($template?->id),
            ],
            'description' => ['nullable', 'string', 'max:255'],
            'content_type' => ['nullable', Rule::enum(ContentType::class)],
            'items' => ['required', 'array', 'min:1'],
            'items.*.title' => ['required', 'string', 'max:160'],
            'items.*.start_offset_days' => ['required', 'integer', 'min:-365', 'max:365'],
            'items.*.end_offset_days' => ['required', 'integer', 'min:-365', 'max:365'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $items = $this->input('items', []);
            if (! is_array($items)) {
                return;
            }

            foreach ($items as $index => $item) {
                $start = isset($item['start_offset_days']) ? (int) $item['start_offset_days'] : 0;
                $end = isset($item['end_offset_days']) ? (int) $item['end_offset_days'] : 0;
                if ($end < $start) {
                    $validator->errors()->add(
                        "items.{$index}.end_offset_days",
                        'Selesai tidak boleh lebih awal dari mulai.',
                    );
                }
            }
        });
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Masukkan nama template.',
            'name.unique' => 'Nama template sudah digunakan di workspace ini.',
            'items.required' => 'Tambahkan minimal 1 langkah.',
            'items.min' => 'Tambahkan minimal 1 langkah.',
            'items.*.title.required' => 'Masukkan judul langkah.',
        ];
    }
}

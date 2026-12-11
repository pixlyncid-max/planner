<?php

namespace App\Features\Tasks\Requests;

use App\Models\Content;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class ApplyChecklistTemplateRequest extends FormRequest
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
        $workspaceId = $this->user()?->workspace_id;

        return [
            'template_id' => [
                'required',
                'integer',
                Rule::exists('checklist_templates', 'id')->where('workspace_id', $workspaceId),
            ],
            'content_id' => [
                'nullable',
                'integer',
                Rule::exists('contents', 'id')->where('workspace_id', $workspaceId),
            ],
            'reference_date' => ['nullable', 'date'],
            'items' => ['nullable', 'array', 'min:1'],
            'items.*.title' => ['required_with:items', 'string', 'max:160'],
            'items.*.start_date' => ['required_with:items', 'date'],
            'items.*.end_date' => ['required_with:items', 'date'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $contentId = $this->input('content_id');
            $refDate = $this->input('reference_date');

            if (($refDate === null || $refDate === '') && empty($this->input('items'))) {
                if ($contentId === null || $contentId === '') {
                    $validator->errors()->add('reference_date', 'Masukkan tanggal acuan.');
                } else {
                    $content = Content::query()->find($contentId);
                    if ($content !== null && $content->publish_date === null && $content->publish_at === null) {
                        $validator->errors()->add(
                            'reference_date',
                            'Konten belum punya tanggal tayang. Isi tanggal acuan manual.',
                        );
                    }
                }
            }

            $items = $this->input('items');
            if (is_array($items)) {
                foreach ($items as $idx => $item) {
                    $start = $item['start_date'] ?? null;
                    $end = $item['end_date'] ?? null;
                    if (is_string($start) && is_string($end) && $end < $start) {
                        $validator->errors()->add(
                            "items.{$idx}.end_date",
                            'Tanggal selesai tidak boleh sebelum tanggal mulai.',
                        );
                    }
                }
            }
        });
    }
}

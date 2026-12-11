<?php

namespace App\Features\Accounts\Requests;

use App\Enums\Platform;
use App\Models\Account;
use App\Support\Palette;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAccountRequest extends FormRequest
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
        /** @var Account $account */
        $account = $this->route('account');
        $workspaceId = $this->user()->workspace_id;

        return [
            'name' => [
                'required',
                'string',
                'max:80',
                Rule::unique('accounts', 'name')
                    ->where('workspace_id', $workspaceId)
                    ->where('platform', (string) ($this->input('platform') ?: $account->platform->value))
                    ->ignore($account->id),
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
        return (new StoreAccountRequest)->messages();
    }
}

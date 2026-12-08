<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ModerateJobRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('ADMIN') === true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'action' => is_string($this->action) ? strtoupper(trim($this->action)) : $this->action,
        ]);
    }

    public function rules(): array
    {
        return [
            'action' => ['required', Rule::in(['CLOSE', 'REOPEN'])],
            'note' => ['nullable', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'action.required' => 'Tindakan moderasi wajib dipilih',
            'action.in' => 'Tindakan moderasi tidak valid',
        ];
    }
}

<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('ADMIN') === true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'status' => is_string($this->status) ? strtoupper(trim($this->status)) : $this->status,
        ]);
    }

    public function rules(): array
    {
        return [
            'status' => ['required', Rule::in(['PENDING', 'ACTIVE', 'SUSPENDED', 'CLOSED'])],
            'note' => ['nullable', 'string', 'max:500'],
        ];
    }
}

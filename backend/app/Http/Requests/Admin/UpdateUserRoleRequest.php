<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateUserRoleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('ADMIN') === true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'role' => is_string($this->role) ? strtoupper(trim($this->role)) : $this->role,
        ]);
    }

    public function rules(): array
    {
        // Admin tidak dapat diangkat lewat endpoint ini (cegah privilege escalation).
        return [
            'role' => ['required', Rule::in(['SELLER', 'BUYER'])],
        ];
    }

    public function messages(): array
    {
        return [
            'role.in' => 'Peran hanya dapat diubah menjadi Penjual atau Pembeli',
        ];
    }
}

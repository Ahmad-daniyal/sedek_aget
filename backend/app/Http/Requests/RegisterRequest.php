<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'email' => is_string($this->email) ? strtolower(trim($this->email)) : $this->email,
            'phone' => $this->phone === '' ? null : $this->phone,
            'accountType' => is_string($this->accountType)
                ? strtoupper(trim($this->accountType))
                : $this->accountType,
        ]);
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:80'],
            'email' => ['required', 'email', 'max:120', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'min:8', 'max:20'],
            'password' => ['required', 'string', 'min:8', 'max:72'],
            // Admin tidak pernah boleh dibuat lewat registrasi publik.
            'accountType' => ['nullable', Rule::in(['BUYER', 'SELLER'])],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama wajib diisi',
            'name.min' => 'Nama minimal 2 karakter',
            'email.required' => 'Email wajib diisi',
            'email.email' => 'Email tidak valid',
            'email.unique' => 'Email sudah terdaftar',
            'phone.min' => 'Nomor telepon minimal 8 digit',
            'password.required' => 'Password wajib diisi',
            'password.min' => 'Password minimal 8 karakter',
            'accountType.in' => 'Jenis akun harus Pembeli atau Penjual',
        ];
    }
}

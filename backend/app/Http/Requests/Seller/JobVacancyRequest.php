<?php

namespace App\Http\Requests\Seller;

use App\Models\JobVacancy;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class JobVacancyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasRole('SELLER') === true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'status' => is_string($this->status) ? strtoupper(trim($this->status)) : $this->status,
            'employmentType' => is_string($this->employmentType)
                ? strtoupper(trim($this->employmentType))
                : $this->employmentType,
        ]);
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'min:3', 'max:140'],
            'description' => ['required', 'string', 'min:20', 'max:5000'],
            'requirements' => ['nullable', 'string', 'max:5000'],
            'location' => ['required', 'string', 'min:2', 'max:160'],
            'employmentType' => ['required', Rule::in(JobVacancy::EMPLOYMENT_TYPES)],
            'positionsAvailable' => ['required', 'integer', 'min:1', 'max:999'],
            'salaryMin' => ['nullable', 'integer', 'min:0'],
            'salaryMax' => ['nullable', 'integer', 'min:0', 'gte:salaryMin'],
            'applicationDeadline' => ['nullable', 'date'],
            'contactInfo' => ['nullable', 'string', 'max:160', 'required_without:howToApply'],
            'howToApply' => ['nullable', 'string', 'max:1000', 'required_without:contactInfo'],
            'status' => ['nullable', Rule::in([JobVacancy::STATUS_DRAFT, JobVacancy::STATUS_PUBLISHED])],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul pekerjaan wajib diisi',
            'description.required' => 'Deskripsi pekerjaan wajib diisi',
            'description.min' => 'Deskripsi minimal 20 karakter',
            'location.required' => 'Lokasi pekerjaan wajib diisi',
            'employmentType.required' => 'Jenis pekerjaan wajib dipilih',
            'employmentType.in' => 'Jenis pekerjaan tidak valid',
            'positionsAvailable.min' => 'Jumlah tenaga kerja minimal 1',
            'salaryMax.gte' => 'Gaji maksimum tidak boleh lebih kecil dari gaji minimum',
            'contactInfo.required_without' => 'Isi kontak atau petunjuk cara melamar',
            'howToApply.required_without' => 'Isi kontak atau petunjuk cara melamar',
        ];
    }
}

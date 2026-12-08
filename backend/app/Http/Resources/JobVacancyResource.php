<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

class JobVacancyResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'location' => $this->location,
            'employmentType' => $this->employmentType,
            'positionsAvailable' => $this->positionsAvailable,
            'salaryMin' => $this->salaryMin,
            'salaryMax' => $this->salaryMax,
            'applicationDeadline' => $this->applicationDeadline?->toDateString(),
            'status' => $this->status,
            'summary' => Str::limit($this->description, 160),
            'store' => $this->whenLoaded('store', fn () => [
                'id' => $this->store->id,
                'name' => $this->store->name,
                'slug' => $this->store->slug,
                'logoUrl' => $this->store->logoUrl,
                'address' => $this->store->address,
            ]),
            'createdAt' => $this->createdAt?->toISOString(),
        ];
    }
}

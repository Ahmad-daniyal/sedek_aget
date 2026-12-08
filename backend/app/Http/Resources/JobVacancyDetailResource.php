<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class JobVacancyDetailResource extends JobVacancyResource
{
    public function toArray(Request $request): array
    {
        return array_merge(parent::toArray($request), [
            'description' => $this->description,
            'requirements' => $this->requirements,
            'contactInfo' => $this->contactInfo,
            'howToApply' => $this->howToApply,
            'publishedAt' => $this->publishedAt?->toISOString(),
            'moderationNote' => $this->moderationNote,
            'createdById' => $this->createdById,
            'store' => $this->whenLoaded('store', fn () => [
                'id' => $this->store->id,
                'name' => $this->store->name,
                'slug' => $this->store->slug,
                'logoUrl' => $this->store->logoUrl,
                'address' => $this->store->address,
                'phone' => $this->store->phone,
                'status' => $this->store->status,
            ]),
        ]);
    }
}

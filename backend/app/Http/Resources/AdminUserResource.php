<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class AdminUserResource extends UserResource
{
    public function toArray(Request $request): array
    {
        return array_merge(parent::toArray($request), [
            'storeCount' => $this->whenCounted('stores', $this->stores_count, 0),
            'jobCount' => $this->whenCounted('jobVacancies', $this->job_vacancies_count, 0),
        ]);
    }
}

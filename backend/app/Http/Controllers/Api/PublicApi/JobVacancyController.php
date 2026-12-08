<?php

namespace App\Http\Controllers\Api\PublicApi;

use App\Http\Controllers\Controller;
use App\Http\Resources\JobVacancyDetailResource;
use App\Http\Resources\JobVacancyResource;
use App\Services\JobVacancyService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JobVacancyController extends Controller
{
    public function __construct(private readonly JobVacancyService $jobService) {}

    public function index(Request $request): JsonResponse
    {
        $jobs = $this->jobService->publicList($request->only(['q', 'type', 'location']));

        return ApiResponse::paginated($jobs, JobVacancyResource::class);
    }

    public function show(string $slug): JsonResponse
    {
        $job = $this->jobService->publicShow($slug);

        return ApiResponse::ok(JobVacancyDetailResource::make($job)->resolve());
    }

    public function meta(): JsonResponse
    {
        return ApiResponse::ok($this->jobService->meta());
    }
}

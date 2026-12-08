<?php

namespace App\Http\Controllers\Api\Seller;

use App\Http\Controllers\Controller;
use App\Http\Requests\Seller\JobVacancyRequest;
use App\Http\Resources\JobVacancyDetailResource;
use App\Http\Resources\JobVacancyResource;
use App\Models\JobVacancy;
use App\Services\JobVacancyService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JobVacancyController extends Controller
{
    public function __construct(private readonly JobVacancyService $jobService) {}

    public function index(Request $request): JsonResponse
    {
        $jobs = $this->jobService->sellerList($request->user());

        return ApiResponse::paginated($jobs, JobVacancyResource::class);
    }

    public function store(JobVacancyRequest $request): JsonResponse
    {
        $this->authorize('create', JobVacancy::class);

        $job = $this->jobService->create($request->user(), $request->validated());

        return ApiResponse::ok(
            ['job' => JobVacancyDetailResource::make($job->load('store'))->resolve()],
            201,
        );
    }

    public function show(JobVacancy $job): JsonResponse
    {
        $this->authorize('view', $job);

        return ApiResponse::ok(
            ['job' => JobVacancyDetailResource::make($job->load('store'))->resolve()],
        );
    }

    public function update(JobVacancyRequest $request, JobVacancy $job): JsonResponse
    {
        $this->authorize('update', $job);

        $updated = $this->jobService->update($job, $request->validated());

        return ApiResponse::ok(['job' => JobVacancyDetailResource::make($updated)->resolve()]);
    }

    public function destroy(JobVacancy $job): JsonResponse
    {
        $this->authorize('delete', $job);

        $job->delete();

        return ApiResponse::ok(['message' => 'Lowongan dihapus']);
    }

    public function publish(JobVacancy $job): JsonResponse
    {
        $this->authorize('publish', $job);

        $updated = $this->jobService->publish($job);

        return ApiResponse::ok(['job' => JobVacancyDetailResource::make($updated)->resolve()]);
    }

    public function close(JobVacancy $job): JsonResponse
    {
        $this->authorize('close', $job);

        $updated = $this->jobService->close($job);

        return ApiResponse::ok(['job' => JobVacancyDetailResource::make($updated)->resolve()]);
    }
}

<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ModerateJobRequest;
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
        $jobs = $this->jobService->adminList($request->only(['q', 'status']));

        return ApiResponse::paginated($jobs, JobVacancyResource::class);
    }

    public function show(JobVacancy $job): JsonResponse
    {
        $this->authorize('view', $job);

        return ApiResponse::ok(
            ['job' => JobVacancyDetailResource::make($job->load('store'))->resolve()],
        );
    }

    public function moderate(ModerateJobRequest $request, JobVacancy $job): JsonResponse
    {
        $this->authorize('moderate', JobVacancy::class);

        $updated = $this->jobService->moderate(
            $job,
            $request->validated('action'),
            $request->validated('note'),
            $request->user(),
        );

        return ApiResponse::ok(['job' => JobVacancyDetailResource::make($updated)->resolve()]);
    }

    public function destroy(JobVacancy $job): JsonResponse
    {
        $this->authorize('delete', $job);

        $job->delete();

        return ApiResponse::ok(['message' => 'Lowongan dihapus']);
    }
}

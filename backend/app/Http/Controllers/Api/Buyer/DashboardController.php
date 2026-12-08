<?php

namespace App\Http\Controllers\Api\Buyer;

use App\Http\Controllers\Controller;
use App\Http\Resources\JobVacancyResource;
use App\Services\DashboardService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __construct(private readonly DashboardService $dashboardService) {}

    public function index(Request $request): JsonResponse
    {
        $summary = $this->dashboardService->buyer();

        return ApiResponse::ok([
            'user' => [
                'name' => $request->user()->name,
                'email' => $request->user()->email,
            ],
            'marketplace' => $summary['marketplace'],
            'jobs' => $summary['jobs'],
            'recentJobs' => JobVacancyResource::collection($summary['recentJobs'])->resolve(),
        ]);
    }
}

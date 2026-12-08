<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\JobVacancyResource;
use App\Http\Resources\StoreResource;
use App\Services\DashboardService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function __construct(private readonly DashboardService $dashboardService) {}

    public function index(): JsonResponse
    {
        $summary = $this->dashboardService->admin();

        return ApiResponse::ok([
            'users' => $summary['users'],
            'stores' => $summary['stores'],
            'products' => $summary['products'],
            'jobs' => $summary['jobs'],
            'recentJobs' => JobVacancyResource::collection($summary['recentJobs'])->resolve(),
            'pendingStores' => StoreResource::collection($summary['pendingStores'])->resolve(),
        ]);
    }
}

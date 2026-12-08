<?php

namespace App\Http\Controllers\Api\Seller;

use App\Http\Controllers\Controller;
use App\Http\Resources\JobVacancyResource;
use App\Http\Resources\StoreResource;
use App\Services\DashboardService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __construct(private readonly DashboardService $dashboardService) {}

    public function index(Request $request): JsonResponse
    {
        $summary = $this->dashboardService->seller($request->user());

        return ApiResponse::ok([
            'store' => $summary['store'] ? StoreResource::make($summary['store'])->resolve() : null,
            'products' => $summary['products'],
            'jobs' => $summary['jobs'],
            'recentJobs' => JobVacancyResource::collection($summary['recentJobs'])->resolve(),
        ]);
    }
}

<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreStatusRequest;
use App\Http\Resources\StoreResource;
use App\Models\Store;
use App\Services\StoreService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StoreController extends Controller
{
    public function __construct(private readonly StoreService $storeService) {}

    public function index(Request $request): JsonResponse
    {
        $stores = $this->storeService->adminList($request->only(['q', 'status']));

        return ApiResponse::paginated($stores, StoreResource::class);
    }

    public function updateStatus(StoreStatusRequest $request, Store $store): JsonResponse
    {
        $this->authorize('updateStatus', Store::class);

        $updated = $this->storeService->updateStatus($store, $request->validated('status'));

        return ApiResponse::ok(['store' => StoreResource::make($updated)->resolve()]);
    }
}

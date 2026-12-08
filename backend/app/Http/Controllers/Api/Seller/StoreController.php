<?php

namespace App\Http\Controllers\Api\Seller;

use App\Http\Controllers\Controller;
use App\Http\Requests\Seller\StoreRequest;
use App\Http\Resources\StoreResource;
use App\Models\Store;
use App\Services\SellerStoreService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StoreController extends Controller
{
    public function __construct(private readonly SellerStoreService $storeService) {}

    public function show(Request $request): JsonResponse
    {
        $store = $this->storeService->forSeller($request->user());

        return ApiResponse::ok([
            'store' => $store ? StoreResource::make($store)->resolve() : null,
        ]);
    }

    public function store(StoreRequest $request): JsonResponse
    {
        $this->authorize('create', Store::class);

        $store = $this->storeService->create($request->user(), $request->validated());

        return ApiResponse::ok(['store' => StoreResource::make($store)->resolve()], 201);
    }

    public function update(StoreRequest $request): JsonResponse
    {
        $store = $this->storeService->forSeller($request->user());

        abort_if(! $store, 404, 'Toko tidak ditemukan');

        $this->authorize('update', $store);

        $updated = $this->storeService->update($store, $request->validated());

        return ApiResponse::ok(['store' => StoreResource::make($updated)->resolve()]);
    }
}

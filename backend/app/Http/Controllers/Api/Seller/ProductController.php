<?php

namespace App\Http\Controllers\Api\Seller;

use App\Http\Controllers\Controller;
use App\Http\Requests\Seller\ProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Services\ProductService;
use App\Services\SellerStoreService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function __construct(
        private readonly ProductService $productService,
        private readonly SellerStoreService $storeService,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $store = $this->storeService->forSeller($request->user());

        if (! $store) {
            return ApiResponse::fail('Buat profil toko terlebih dahulu', 404);
        }

        $products = $this->productService->list($store);

        return ApiResponse::ok(['items' => ProductResource::collection($products)->resolve()]);
    }

    public function store(ProductRequest $request): JsonResponse
    {
        $store = $this->storeService->forSeller($request->user());

        if (! $store) {
            return ApiResponse::fail('Buat profil toko terlebih dahulu', 404);
        }

        $this->authorize('create', [Product::class, $store]);

        $product = $this->productService->create($store, $request->validated());

        return ApiResponse::ok(['product' => ProductResource::make($product)->resolve()], 201);
    }

    public function update(ProductRequest $request, Product $product): JsonResponse
    {
        $this->authorize('update', $product);

        $updated = $this->productService->update($product, $request->validated());

        return ApiResponse::ok(['product' => ProductResource::make($updated)->resolve()]);
    }

    public function destroy(Product $product): JsonResponse
    {
        $this->authorize('delete', $product);

        $this->productService->delete($product);

        return ApiResponse::ok(['message' => 'Produk dihapus']);
    }
}

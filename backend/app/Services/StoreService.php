<?php

namespace App\Services;

use App\Models\Store;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

final class StoreService
{
    public function list(?string $search, ?string $category): Collection
    {
        $query = Store::query()
            ->with('categories')
            ->withCount('products')
            ->where('status', 'ACTIVE');

        if ($search) {
            $query->where(function ($builder) use ($search): void {
                $builder->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhere('address', 'like', "%{$search}%");
            });
        }

        if ($category) {
            $query->whereHas('categories', fn ($builder) => $builder->where('slug', $category));
        }

        return $query
            ->orderByDesc('verificationScore')
            ->orderBy('name')
            ->get();
    }

    public function getBySlug(string $slug): Store
    {
        return Store::where('slug', $slug)
            ->with('categories')
            ->with(['products' => fn ($builder) => $builder->where('isActive', true)->orderBy('name')])
            ->withCount('products')
            ->firstOrFail();
    }

    public function adminList(array $filters): LengthAwarePaginator
    {
        $query = Store::query()
            ->with('owner')
            ->withCount('products')
            ->orderByDesc('createdAt');

        if (! empty($filters['status'])) {
            $query->where('status', strtoupper((string) $filters['status']));
        }

        if (! empty($filters['q'])) {
            $term = trim((string) $filters['q']);
            $query->where(fn ($builder) => $builder
                ->where('name', 'like', "%{$term}%")
                ->orWhere('address', 'like', "%{$term}%"));
        }

        return $query->paginate(15)->withQueryString();
    }

    public function updateStatus(Store $store, string $status): Store
    {
        $store->update(['status' => $status]);

        return $store->refresh()->load('owner')->loadCount('products');
    }
}

<?php

namespace App\Services;

use App\Models\Product;
use App\Models\Store;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Str;

final class ProductService
{
    public function list(Store $store): Collection
    {
        return $store->products()->orderBy('name')->get();
    }

    public function create(Store $store, array $data): Product
    {
        return $store->products()->create([
            'name' => $data['name'],
            'slug' => $this->uniqueSlug($store, $data['name']),
            'description' => $data['description'] ?? null,
            'price' => $data['price'],
            'stock' => $data['stock'],
            'imageUrl' => $data['imageUrl'] ?? null,
            'isActive' => $data['isActive'] ?? true,
        ]);
    }

    public function update(Product $product, array $data): Product
    {
        $attributes = [
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
            'price' => $data['price'],
            'stock' => $data['stock'],
            'imageUrl' => $data['imageUrl'] ?? null,
            'isActive' => $data['isActive'] ?? $product->isActive,
        ];

        if ($product->name !== $data['name']) {
            $attributes['slug'] = $this->uniqueSlug($product->store, $data['name'], $product->id);
        }

        $product->update($attributes);

        return $product->refresh();
    }

    public function delete(Product $product): void
    {
        $product->delete();
    }

    private function uniqueSlug(Store $store, string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name) ?: 'produk';
        $slug = $base;
        $suffix = 2;

        while ($store->products()
            ->where('slug', $slug)
            ->when($ignoreId, fn ($query) => $query->whereKeyNot($ignoreId))
            ->exists()) {
            $slug = "{$base}-{$suffix}";
            $suffix++;
        }

        return $slug;
    }
}

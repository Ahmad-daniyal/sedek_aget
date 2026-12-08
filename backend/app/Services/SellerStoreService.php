<?php

namespace App\Services;

use App\Models\Store;
use App\Models\User;
use App\Support\UniqueSlug;
use Illuminate\Validation\ValidationException;

final class SellerStoreService
{
    public function forSeller(User $user): ?Store
    {
        return $user->stores()
            ->with('categories')
            ->withCount('products')
            ->orderBy('id')
            ->first();
    }

    public function create(User $user, array $data): Store
    {
        if ($user->stores()->exists()) {
            throw ValidationException::withMessages([
                'store' => 'Akun ini sudah memiliki toko',
            ]);
        }

        $store = Store::create([
            'ownerId' => $user->id,
            'name' => $data['name'],
            'slug' => UniqueSlug::make($data['name'], Store::class),
            'description' => $data['description'] ?? null,
            'phone' => $data['phone'] ?? null,
            'address' => $data['address'] ?? null,
            'latitude' => $data['latitude'] ?? null,
            'longitude' => $data['longitude'] ?? null,
            'logoUrl' => $data['logoUrl'] ?? null,
            'bannerUrl' => $data['bannerUrl'] ?? null,
            'status' => 'PENDING',
        ]);

        $this->syncLocation($store, $data);

        return $store->refresh()->load('categories')->loadCount('products');
    }

    public function update(Store $store, array $data): Store
    {
        $store->update([
            'name' => $data['name'],
            'description' => $data['description'] ?? $store->description,
            'phone' => $data['phone'] ?? $store->phone,
            'address' => $data['address'] ?? $store->address,
            'latitude' => $data['latitude'] ?? $store->latitude,
            'longitude' => $data['longitude'] ?? $store->longitude,
            'logoUrl' => $data['logoUrl'] ?? $store->logoUrl,
            'bannerUrl' => $data['bannerUrl'] ?? $store->bannerUrl,
        ]);

        $this->syncLocation($store, $data);

        return $store->refresh()->load('categories')->loadCount('products');
    }

    private function syncLocation(Store $store, array $data): void
    {
        $location = $store->location;
        $address = $data['address'] ?? $location?->address;
        $latitude = $data['latitude'] ?? $location?->latitude;
        $longitude = $data['longitude'] ?? $location?->longitude;

        // Tabel lokasi mewajibkan alamat dan koordinat lengkap.
        if ($address === null || $latitude === null || $longitude === null) {
            return;
        }

        $store->location()->updateOrCreate(
            ['storeId' => $store->id],
            [
                'address' => $address,
                'latitude' => $latitude,
                'longitude' => $longitude,
            ],
        );
    }
}

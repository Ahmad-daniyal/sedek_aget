<?php

namespace Tests\Feature;

use App\Models\Store;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StoreProductTest extends TestCase
{
    use RefreshDatabase;

    public function test_seller_can_create_and_update_own_store(): void
    {
        $seller = User::factory()->seller()->create();

        $created = $this->actingAs($seller)->postJson('/api/seller/store', [
            'name' => 'Warung Uji',
            'description' => 'Toko untuk pengujian',
            'address' => 'Jl. Uji No. 1, Bandung',
            'latitude' => -6.9,
            'longitude' => 107.6,
        ])
            ->assertCreated()
            ->assertJsonPath('data.store.name', 'Warung Uji')
            ->assertJsonPath('data.store.status', 'PENDING');

        $storeId = $created->json('data.store.id');

        $this->actingAs($seller)->putJson('/api/seller/store', [
            'name' => 'Warung Uji Baru',
            'address' => 'Jl. Uji No. 2, Bandung',
        ])
            ->assertOk()
            ->assertJsonPath('data.store.id', $storeId)
            ->assertJsonPath('data.store.name', 'Warung Uji Baru');

        $this->assertDatabaseHas('stores', ['id' => $storeId, 'status' => 'PENDING']);
    }

    public function test_seller_cannot_create_second_store(): void
    {
        $seller = User::factory()->seller()->create();
        $this->createStore($seller);

        $this->actingAs($seller)->postJson('/api/seller/store', ['name' => 'Toko Kedua'])
            ->assertUnprocessable();
    }

    public function test_seller_manages_own_products_only(): void
    {
        $owner = User::factory()->seller()->create();
        $other = User::factory()->seller()->create();
        $store = $this->createStore($owner);

        $created = $this->actingAs($owner)->postJson('/api/seller/products', [
            'name' => 'Kopi Susu',
            'price' => 12000,
            'stock' => 10,
        ])
            ->assertCreated()
            ->assertJsonPath('data.product.storeId', $store->id);

        $productId = $created->json('data.product.id');

        $this->actingAs($other)->putJson("/api/seller/products/{$productId}", [
            'name' => 'Diubah',
            'price' => 1,
            'stock' => 1,
        ])->assertForbidden();

        $this->actingAs($owner)->putJson("/api/seller/products/{$productId}", [
            'name' => 'Kopi Susu Gula Aren',
            'price' => 15000,
            'stock' => 8,
        ])
            ->assertOk()
            ->assertJsonPath('data.product.price', 15000);

        $this->actingAs($owner)->deleteJson("/api/seller/products/{$productId}")->assertOk();
        $this->assertDatabaseMissing('products', ['id' => $productId]);
    }

    private function createStore(User $owner): Store
    {
        return Store::create([
            'ownerId' => $owner->id,
            'name' => 'Toko '.$owner->name,
            'slug' => 'toko-'.$owner->id,
            'status' => 'ACTIVE',
        ]);
    }
}

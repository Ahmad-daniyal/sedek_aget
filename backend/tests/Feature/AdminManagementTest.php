<?php

namespace Tests\Feature;

use App\Models\Store;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_list_users_and_change_role(): void
    {
        $admin = User::factory()->admin()->create();
        $buyer = User::factory()->create(['name' => 'Calon Penjual']);

        $this->actingAs($admin)->getJson('/api/admin/users?role=BUYER')
            ->assertOk()
            ->assertJsonPath('data.meta.total', 1)
            ->assertJsonPath('data.items.0.email', $buyer->email);

        $this->actingAs($admin)->patchJson("/api/admin/users/{$buyer->id}/role", ['role' => 'SELLER'])
            ->assertOk()
            ->assertJsonPath('data.user.role', 'SELLER');

        $this->assertDatabaseHas('users', ['id' => $buyer->id, 'role' => 'SELLER']);
    }

    public function test_admin_cannot_change_admin_role_or_promote_to_admin(): void
    {
        $admin = User::factory()->admin()->create();
        $otherAdmin = User::factory()->admin()->create();
        $buyer = User::factory()->create();

        $this->actingAs($admin)->patchJson("/api/admin/users/{$otherAdmin->id}/role", ['role' => 'SELLER'])
            ->assertUnprocessable();

        $this->actingAs($admin)->patchJson("/api/admin/users/{$buyer->id}/role", ['role' => 'ADMIN'])
            ->assertUnprocessable();
    }

    public function test_admin_can_list_stores_and_update_status(): void
    {
        $admin = User::factory()->admin()->create();
        $seller = User::factory()->seller()->create();
        $store = Store::create([
            'ownerId' => $seller->id,
            'name' => 'Toko Verifikasi',
            'slug' => 'toko-verifikasi',
            'status' => 'PENDING',
        ]);

        $this->actingAs($admin)->getJson('/api/admin/stores?status=PENDING')
            ->assertOk()
            ->assertJsonPath('data.meta.total', 1)
            ->assertJsonPath('data.items.0.id', $store->id);

        $this->actingAs($admin)->patchJson("/api/admin/stores/{$store->id}/status", ['status' => 'ACTIVE'])
            ->assertOk()
            ->assertJsonPath('data.store.status', 'ACTIVE');

        $this->assertDatabaseHas('stores', ['id' => $store->id, 'status' => 'ACTIVE']);
    }

    public function test_dashboards_return_role_specific_summary(): void
    {
        $admin = User::factory()->admin()->create();
        $seller = User::factory()->seller()->create();
        $buyer = User::factory()->create();

        $this->actingAs($admin)->getJson('/api/admin/dashboard')
            ->assertOk()
            ->assertJsonStructure(['data' => ['users', 'stores', 'products', 'jobs', 'recentJobs']]);

        $this->actingAs($seller)->getJson('/api/seller/dashboard')
            ->assertOk()
            ->assertJsonStructure(['data' => ['store', 'products', 'jobs', 'recentJobs']]);

        $this->actingAs($buyer)->getJson('/api/buyer/dashboard')
            ->assertOk()
            ->assertJsonStructure(['data' => ['user', 'marketplace', 'jobs', 'recentJobs']]);
    }
}

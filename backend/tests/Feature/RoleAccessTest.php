<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoleAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_is_rejected_from_role_dashboards(): void
    {
        $this->getJson('/api/seller/dashboard')->assertUnauthorized();
        $this->getJson('/api/admin/dashboard')->assertUnauthorized();
        $this->getJson('/api/buyer/dashboard')->assertUnauthorized();
    }

    public function test_buyer_cannot_open_seller_or_admin_area(): void
    {
        $buyer = User::factory()->create();

        $this->actingAs($buyer)->getJson('/api/seller/dashboard')->assertForbidden();
        $this->actingAs($buyer)->getJson('/api/seller/jobs')->assertForbidden();
        $this->actingAs($buyer)->getJson('/api/admin/dashboard')->assertForbidden();
        $this->actingAs($buyer)->getJson('/api/buyer/dashboard')->assertOk();
    }

    public function test_seller_cannot_open_admin_area(): void
    {
        $seller = User::factory()->seller()->create();

        $this->actingAs($seller)->getJson('/api/admin/dashboard')->assertForbidden();
        $this->actingAs($seller)->getJson('/api/admin/jobs')->assertForbidden();
        $this->actingAs($seller)->getJson('/api/seller/dashboard')->assertOk();
    }

    public function test_admin_cannot_use_seller_or_buyer_area(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)->getJson('/api/seller/jobs')->assertForbidden();
        $this->actingAs($admin)->getJson('/api/buyer/dashboard')->assertForbidden();
        $this->actingAs($admin)->getJson('/api/admin/dashboard')->assertOk();
    }
}

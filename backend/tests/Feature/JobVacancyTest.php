<?php

namespace Tests\Feature;

use App\Models\JobVacancy;
use App\Models\Store;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class JobVacancyTest extends TestCase
{
    use RefreshDatabase;

    public function test_seller_creates_draft_job_for_own_store(): void
    {
        $seller = User::factory()->seller()->create();
        $store = $this->createStore($seller);

        $this->actingAs($seller)->postJson('/api/seller/jobs', $this->payload())
            ->assertCreated()
            ->assertJsonPath('data.job.status', 'DRAFT')
            ->assertJsonPath('data.job.store.id', $store->id);

        $this->assertDatabaseHas('job_vacancies', [
            'storeId' => $store->id,
            'createdById' => $seller->id,
            'title' => 'Barista Paruh Waktu',
            'status' => 'DRAFT',
        ]);
    }

    public function test_seller_must_have_store_before_creating_job(): void
    {
        $seller = User::factory()->seller()->create();

        $this->actingAs($seller)->postJson('/api/seller/jobs', $this->payload())
            ->assertUnprocessable()
            ->assertJsonPath('success', false);
    }

    public function test_seller_can_publish_and_close_own_job(): void
    {
        $job = $this->createJob($this->createSeller());

        $this->actingAs($job->creator)->postJson("/api/seller/jobs/{$job->id}/publish")
            ->assertOk()
            ->assertJsonPath('data.job.status', 'PUBLISHED');

        $this->getJson('/api/jobs')->assertOk()->assertJsonPath('data.meta.total', 1);

        $this->actingAs($job->creator)->postJson("/api/seller/jobs/{$job->id}/close")
            ->assertOk()
            ->assertJsonPath('data.job.status', 'CLOSED');

        $this->getJson('/api/jobs')->assertOk()->assertJsonPath('data.meta.total', 0);
    }

    public function test_seller_cannot_edit_or_delete_other_seller_job(): void
    {
        $job = $this->createJob($this->createSeller());
        $other = $this->createSeller();

        $this->actingAs($other)->putJson("/api/seller/jobs/{$job->id}", $this->payload(['title' => 'Diambil alih']))
            ->assertForbidden();

        $this->actingAs($other)->deleteJson("/api/seller/jobs/{$job->id}")
            ->assertForbidden();
    }

    public function test_buyer_cannot_create_job(): void
    {
        $buyer = User::factory()->create();

        $this->actingAs($buyer)->postJson('/api/seller/jobs', $this->payload())
            ->assertForbidden();
    }

    public function test_public_list_shows_published_jobs_and_supports_search_filter(): void
    {
        $seller = $this->createSeller();
        $store = $seller->stores()->first();

        JobVacancy::create(array_merge($this->payload([
            'title' => 'Kasir Toko',
            'slug' => 'kasir-toko',
            'location' => 'Cimahi, Jawa Barat',
            'employmentType' => 'FULL_TIME',
            'status' => 'PUBLISHED',
            'publishedAt' => now(),
        ]), [
            'storeId' => $store->id,
            'createdById' => $seller->id,
        ]));

        JobVacancy::create(array_merge($this->payload([
            'title' => 'Desainer Grafis',
            'slug' => 'desainer-grafis',
            'location' => 'Bandung, Jawa Barat',
            'employmentType' => 'FREELANCE',
            'status' => 'DRAFT',
        ]), [
            'storeId' => $store->id,
            'createdById' => $seller->id,
        ]));

        $this->getJson('/api/jobs')->assertOk()->assertJsonPath('data.meta.total', 1);

        $this->getJson('/api/jobs?q=kasir')->assertOk()->assertJsonPath('data.meta.total', 1);
        $this->getJson('/api/jobs?q=tidakada')->assertOk()->assertJsonPath('data.meta.total', 0);
        $this->getJson('/api/jobs?type=FULL_TIME')->assertOk()->assertJsonPath('data.meta.total', 1);
        $this->getJson('/api/jobs?location=Cimahi')->assertOk()->assertJsonPath('data.meta.total', 1);

        $this->getJson('/api/jobs/kasir-toko')
            ->assertOk()
            ->assertJsonPath('data.title', 'Kasir Toko');

        $this->getJson('/api/jobs/desainer-grafis')->assertNotFound();
    }

    public function test_admin_can_moderate_and_delete_jobs(): void
    {
        $admin = User::factory()->admin()->create();
        $job = $this->createJob($this->createSeller(), ['status' => 'PUBLISHED']);

        $this->actingAs($admin)->patchJson("/api/admin/jobs/{$job->id}/moderate", [
            'action' => 'CLOSE',
            'note' => 'Informasi kontak tidak jelas',
        ])
            ->assertOk()
            ->assertJsonPath('data.job.status', 'CLOSED')
            ->assertJsonPath('data.job.moderationNote', 'Informasi kontak tidak jelas');

        $this->assertDatabaseHas('job_vacancies', [
            'id' => $job->id,
            'status' => 'CLOSED',
            'moderatedById' => $admin->id,
        ]);

        $this->getJson('/api/jobs')->assertOk()->assertJsonPath('data.meta.total', 0);

        $this->actingAs($admin)->patchJson("/api/admin/jobs/{$job->id}/moderate", [
            'action' => 'REOPEN',
        ])->assertOk()->assertJsonPath('data.job.status', 'PUBLISHED');

        $this->actingAs($admin)->deleteJson("/api/admin/jobs/{$job->id}")->assertOk();
        $this->assertDatabaseMissing('job_vacancies', ['id' => $job->id]);
    }

    public function test_admin_job_list_contains_all_statuses(): void
    {
        $admin = User::factory()->admin()->create();
        $seller = $this->createSeller();

        $this->createJob($seller, ['title' => 'Lowongan Aktif', 'status' => 'PUBLISHED']);
        $this->createJob($seller, ['title' => 'Lowongan Draft', 'status' => 'DRAFT']);

        $this->actingAs($admin)->getJson('/api/admin/jobs')
            ->assertOk()
            ->assertJsonPath('data.meta.total', 2);
    }

    private function createSeller(): User
    {
        $seller = User::factory()->seller()->create();
        $this->createStore($seller);

        return $seller->refresh();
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

    private function createJob(User $seller, array $overrides = []): JobVacancy
    {
        $store = $seller->stores()->firstOrFail();
        $attributes = array_merge($this->payload($overrides), [
            'storeId' => $store->id,
            'createdById' => $seller->id,
            'slug' => $overrides['slug'] ?? 'lowongan-'.$seller->id.'-'.uniqid(),
        ]);

        return JobVacancy::create($attributes)->load('creator');
    }

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'title' => 'Barista Paruh Waktu',
            'description' => 'Melayani pelanggan dan menyiapkan minuman sesuai resep toko.',
            'requirements' => 'Ramah, teliti, dan bersedia bekerja pagi.',
            'location' => 'Bandung, Jawa Barat',
            'employmentType' => 'PART_TIME',
            'positionsAvailable' => 2,
            'salaryMin' => 1500000,
            'salaryMax' => 2200000,
            'applicationDeadline' => now()->addDays(14)->toDateString(),
            'contactInfo' => '081234567890',
            'howToApply' => 'Hubungi kontak pada jam kerja.',
            'status' => 'DRAFT',
        ], $overrides);
    }
}

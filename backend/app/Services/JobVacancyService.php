<?php

namespace App\Services;

use App\Models\JobVacancy;
use App\Models\User;
use App\Support\UniqueSlug;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Validation\ValidationException;

final class JobVacancyService
{
    private const PER_PAGE = 9;

    public function publicList(array $filters): LengthAwarePaginator
    {
        $query = JobVacancy::query()
            ->with('store')
            ->where('status', JobVacancy::STATUS_PUBLISHED)
            ->orderByDesc('publishedAt')
            ->orderByDesc('id');

        if (! empty($filters['q'])) {
            $term = trim((string) $filters['q']);
            $query->where(function ($builder) use ($term): void {
                $builder->where('title', 'like', "%{$term}%")
                    ->orWhere('description', 'like', "%{$term}%")
                    ->orWhere('location', 'like', "%{$term}%")
                    ->orWhereHas('store', fn ($store) => $store->where('name', 'like', "%{$term}%"));
            });
        }

        if (! empty($filters['type'])) {
            $query->where('employmentType', strtoupper((string) $filters['type']));
        }

        if (! empty($filters['location'])) {
            $query->where('location', 'like', '%'.trim((string) $filters['location']).'%');
        }

        return $query->paginate(self::PER_PAGE)->withQueryString();
    }

    public function publicShow(string $slug): JobVacancy
    {
        return JobVacancy::query()
            ->with('store')
            ->where('slug', $slug)
            ->where('status', JobVacancy::STATUS_PUBLISHED)
            ->firstOrFail();
    }

    public function meta(): array
    {
        return [
            'employmentTypes' => [
                ['value' => 'FULL_TIME', 'label' => 'Full-time'],
                ['value' => 'PART_TIME', 'label' => 'Part-time'],
                ['value' => 'FREELANCE', 'label' => 'Freelance'],
                ['value' => 'CONTRACT', 'label' => 'Kontrak'],
            ],
            'locations' => JobVacancy::query()
                ->where('status', JobVacancy::STATUS_PUBLISHED)
                ->select('location')
                ->distinct()
                ->orderBy('location')
                ->pluck('location'),
        ];
    }

    public function sellerList(User $user): LengthAwarePaginator
    {
        return JobVacancy::query()
            ->with('store')
            ->where('createdById', $user->id)
            ->orderByDesc('createdAt')
            ->paginate(10);
    }

    public function create(User $user, array $data): JobVacancy
    {
        $store = $user->stores()->orderBy('id')->first();

        if (! $store) {
            throw ValidationException::withMessages([
                'store' => 'Buat profil toko terlebih dahulu sebelum memasang lowongan',
            ]);
        }

        $status = $data['status'] ?? JobVacancy::STATUS_DRAFT;

        return JobVacancy::create([
            'storeId' => $store->id,
            'createdById' => $user->id,
            'title' => $data['title'],
            'slug' => UniqueSlug::make($data['title'], JobVacancy::class),
            'description' => $data['description'],
            'requirements' => $data['requirements'] ?? null,
            'location' => $data['location'],
            'employmentType' => $data['employmentType'],
            'positionsAvailable' => $data['positionsAvailable'],
            'salaryMin' => $data['salaryMin'] ?? null,
            'salaryMax' => $data['salaryMax'] ?? null,
            'applicationDeadline' => $data['applicationDeadline'] ?? null,
            'contactInfo' => $data['contactInfo'] ?? null,
            'howToApply' => $data['howToApply'] ?? null,
            'status' => $status,
            'publishedAt' => $status === JobVacancy::STATUS_PUBLISHED ? now() : null,
        ]);
    }

    public function update(JobVacancy $job, array $data): JobVacancy
    {
        $status = $data['status'] ?? $job->status;

        $job->fill([
            'title' => $data['title'],
            'description' => $data['description'],
            'requirements' => $data['requirements'] ?? null,
            'location' => $data['location'],
            'employmentType' => $data['employmentType'],
            'positionsAvailable' => $data['positionsAvailable'],
            'salaryMin' => $data['salaryMin'] ?? null,
            'salaryMax' => $data['salaryMax'] ?? null,
            'applicationDeadline' => $data['applicationDeadline'] ?? null,
            'contactInfo' => $data['contactInfo'] ?? null,
            'howToApply' => $data['howToApply'] ?? null,
            'status' => $status,
        ]);

        // Slug stabil setelah publikasi agar tautan publik tidak berubah.
        if ($job->status === JobVacancy::STATUS_DRAFT && $job->isDirty('title')) {
            $job->slug = UniqueSlug::make($data['title'], JobVacancy::class, $job->id);
        }

        if ($status === JobVacancy::STATUS_PUBLISHED && ! $job->publishedAt) {
            $job->publishedAt = now();
        }

        $job->save();

        return $job->refresh()->load('store');
    }

    public function publish(JobVacancy $job): JobVacancy
    {
        $job->update([
            'status' => JobVacancy::STATUS_PUBLISHED,
            'publishedAt' => $job->publishedAt ?? now(),
        ]);

        return $job->refresh()->load('store');
    }

    public function close(JobVacancy $job): JobVacancy
    {
        $job->update(['status' => JobVacancy::STATUS_CLOSED]);

        return $job->refresh()->load('store');
    }

    public function moderate(JobVacancy $job, string $action, ?string $note, User $admin): JobVacancy
    {
        $isReopen = $action === 'REOPEN';

        $job->update([
            'status' => $isReopen ? JobVacancy::STATUS_PUBLISHED : JobVacancy::STATUS_CLOSED,
            'publishedAt' => $isReopen ? ($job->publishedAt ?? now()) : $job->publishedAt,
            'moderationNote' => $note,
            'moderatedById' => $admin->id,
            'moderatedAt' => now(),
        ]);

        return $job->refresh()->load('store');
    }

    public function adminList(array $filters): LengthAwarePaginator
    {
        $query = JobVacancy::query()
            ->with('store')
            ->orderByDesc('createdAt');

        if (! empty($filters['status'])) {
            $query->where('status', strtoupper((string) $filters['status']));
        }

        if (! empty($filters['q'])) {
            $term = trim((string) $filters['q']);
            $query->where(fn ($builder) => $builder
                ->where('title', 'like', "%{$term}%")
                ->orWhereHas('store', fn ($store) => $store->where('name', 'like', "%{$term}%")));
        }

        return $query->paginate(15)->withQueryString();
    }
}

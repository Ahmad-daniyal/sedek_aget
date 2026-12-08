<?php

namespace App\Services;

use App\Models\JobVacancy;
use App\Models\Product;
use App\Models\Store;
use App\Models\User;

final class DashboardService
{
    public function admin(): array
    {
        return [
            'users' => [
                'total' => User::count(),
                'sellers' => User::where('role', User::ROLE_SELLER)->count(),
                'buyers' => User::where('role', User::ROLE_BUYER)->count(),
                'admins' => User::where('role', User::ROLE_ADMIN)->count(),
            ],
            'stores' => [
                'total' => Store::count(),
                'pending' => Store::where('status', 'PENDING')->count(),
                'active' => Store::where('status', 'ACTIVE')->count(),
                'suspended' => Store::where('status', 'SUSPENDED')->count(),
            ],
            'products' => Product::count(),
            'jobs' => [
                'total' => JobVacancy::count(),
                'published' => JobVacancy::where('status', JobVacancy::STATUS_PUBLISHED)->count(),
                'draft' => JobVacancy::where('status', JobVacancy::STATUS_DRAFT)->count(),
                'closed' => JobVacancy::where('status', JobVacancy::STATUS_CLOSED)->count(),
            ],
            'recentJobs' => JobVacancy::with('store')->orderByDesc('createdAt')->limit(5)->get(),
            'pendingStores' => Store::with('owner')->where('status', 'PENDING')->limit(5)->get(),
        ];
    }

    public function seller(User $user): array
    {
        $store = $user->stores()->withCount('products')->orderBy('id')->first();

        return [
            'store' => $store,
            'products' => [
                'total' => $store?->products_count ?? 0,
                'active' => $store?->products()->where('isActive', true)->count() ?? 0,
                'lowStock' => $store?->products()->where('stock', '<=', 5)->count() ?? 0,
            ],
            'jobs' => [
                'total' => JobVacancy::where('createdById', $user->id)->count(),
                'published' => JobVacancy::where('createdById', $user->id)
                    ->where('status', JobVacancy::STATUS_PUBLISHED)->count(),
                'draft' => JobVacancy::where('createdById', $user->id)
                    ->where('status', JobVacancy::STATUS_DRAFT)->count(),
                'closed' => JobVacancy::where('createdById', $user->id)
                    ->where('status', JobVacancy::STATUS_CLOSED)->count(),
            ],
            'recentJobs' => JobVacancy::with('store')
                ->where('createdById', $user->id)
                ->orderByDesc('createdAt')
                ->limit(5)
                ->get(),
        ];
    }

    public function buyer(): array
    {
        return [
            'marketplace' => [
                'activeStores' => Store::where('status', 'ACTIVE')->count(),
                'products' => Product::where('isActive', true)->count(),
            ],
            'jobs' => [
                'published' => JobVacancy::where('status', JobVacancy::STATUS_PUBLISHED)->count(),
            ],
            'recentJobs' => JobVacancy::with('store')
                ->where('status', JobVacancy::STATUS_PUBLISHED)
                ->orderByDesc('publishedAt')
                ->limit(5)
                ->get(),
        ];
    }
}

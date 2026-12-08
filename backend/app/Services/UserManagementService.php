<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Validation\ValidationException;

final class UserManagementService
{
    public function list(array $filters): LengthAwarePaginator
    {
        $query = User::query()
            ->withCount(['stores', 'jobVacancies'])
            ->orderByDesc('createdAt');

        if (! empty($filters['role'])) {
            $query->where('role', strtoupper((string) $filters['role']));
        }

        if (! empty($filters['q'])) {
            $term = trim((string) $filters['q']);
            $query->where(fn ($builder) => $builder
                ->where('name', 'like', "%{$term}%")
                ->orWhere('email', 'like', "%{$term}%"));
        }

        return $query->paginate(15)->withQueryString();
    }

    public function updateRole(User $target, string $role): User
    {
        if ($target->hasRole(User::ROLE_ADMIN)) {
            throw ValidationException::withMessages([
                'role' => 'Peran admin tidak dapat diubah melalui endpoint ini',
            ]);
        }

        $target->update(['role' => $role]);

        return $target->refresh()->loadCount(['stores', 'jobVacancies']);
    }
}

<?php

namespace App\Policies;

use App\Models\Store;
use App\Models\User;

class StorePolicy
{
    public function viewAny(?User $user): bool
    {
        return true;
    }

    public function view(?User $user, Store $store): bool
    {
        return $store->status === 'ACTIVE'
            || $user?->hasRole(User::ROLE_ADMIN)
            || $user?->id === $store->ownerId;
    }

    public function create(User $user): bool
    {
        return $user->hasRole(User::ROLE_SELLER);
    }

    public function update(User $user, Store $store): bool
    {
        return $user->hasRole(User::ROLE_ADMIN) || $user->id === $store->ownerId;
    }

    public function delete(User $user, Store $store): bool
    {
        return $user->hasRole(User::ROLE_ADMIN) || $user->id === $store->ownerId;
    }

    public function updateStatus(User $user): bool
    {
        return $user->hasRole(User::ROLE_ADMIN);
    }
}

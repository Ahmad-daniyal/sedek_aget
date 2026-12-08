<?php

namespace App\Policies;

use App\Models\Product;
use App\Models\Store;
use App\Models\User;

class ProductPolicy
{
    public function create(User $user, Store $store): bool
    {
        return $user->hasRole(User::ROLE_SELLER) && $store->ownerId === $user->id;
    }

    public function update(User $user, Product $product): bool
    {
        return $user->hasRole(User::ROLE_ADMIN)
            || ($user->hasRole(User::ROLE_SELLER) && $product->store?->ownerId === $user->id);
    }

    public function delete(User $user, Product $product): bool
    {
        return $this->update($user, $product);
    }
}

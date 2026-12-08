<?php

namespace App\Policies;

use App\Models\JobVacancy;
use App\Models\User;

class JobVacancyPolicy
{
    public function viewAny(?User $user): bool
    {
        return true;
    }

    public function view(?User $user, JobVacancy $job): bool
    {
        return $job->isPublished()
            || $user?->hasRole(User::ROLE_ADMIN)
            || $user?->id === $job->createdById;
    }

    public function create(User $user): bool
    {
        return $user->hasRole(User::ROLE_SELLER);
    }

    public function update(User $user, JobVacancy $job): bool
    {
        return $user->hasRole(User::ROLE_ADMIN) || $user->id === $job->createdById;
    }

    public function delete(User $user, JobVacancy $job): bool
    {
        return $user->hasRole(User::ROLE_ADMIN) || $user->id === $job->createdById;
    }

    public function publish(User $user, JobVacancy $job): bool
    {
        return $user->id === $job->createdById;
    }

    public function close(User $user, JobVacancy $job): bool
    {
        return $user->hasRole(User::ROLE_ADMIN) || $user->id === $job->createdById;
    }

    public function moderate(User $user): bool
    {
        return $user->hasRole(User::ROLE_ADMIN);
    }
}

<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedUser(
            role: User::ROLE_ADMIN,
            nameKey: 'ADMIN_NAME',
            emailKey: 'ADMIN_EMAIL',
            passwordKey: 'ADMIN_PASSWORD',
            defaultName: 'Admin Lokalin',
        );

        $this->seedUser(
            role: User::ROLE_SELLER,
            nameKey: 'DEMO_SELLER_NAME',
            emailKey: 'DEMO_SELLER_EMAIL',
            passwordKey: 'DEMO_SELLER_PASSWORD',
            defaultName: 'Penjual Demo',
        );

        $this->seedUser(
            role: User::ROLE_BUYER,
            nameKey: 'DEMO_BUYER_NAME',
            emailKey: 'DEMO_BUYER_EMAIL',
            passwordKey: 'DEMO_BUYER_PASSWORD',
            defaultName: 'Pembeli Demo',
        );
    }

    private function seedUser(
        string $role,
        string $nameKey,
        string $emailKey,
        string $passwordKey,
        string $defaultName,
    ): ?User {
        $email = env($emailKey);
        $password = env($passwordKey);

        // Kredensial tidak pernah ditulis di source; seeder hanya membaca .env.
        if (! $email || ! $password) {
            $this->command?->warn("Lewati seed {$role}: {$emailKey}/{$passwordKey} belum diisi di .env");

            return null;
        }

        return User::updateOrCreate(
            ['email' => strtolower($email)],
            [
                'name' => env($nameKey, $defaultName),
                'passwordHash' => Hash::make($password),
                'role' => $role,
            ],
        );
    }
}

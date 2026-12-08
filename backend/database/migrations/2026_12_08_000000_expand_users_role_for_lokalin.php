<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('users')) {
            return;
        }

        if (DB::connection()->getDriverName() === 'mysql') {
            // Enum sementara agar data CUSTOMER bisa dipetakan ke BUYER.
            DB::statement(
                "ALTER TABLE users MODIFY role ENUM('ADMIN', 'CUSTOMER', 'SELLER', 'BUYER') NOT NULL DEFAULT 'CUSTOMER'",
            );
        }

        // Data lama memakai CUSTOMER; peran pembeli kini eksplisit BUYER.
        DB::table('users')->where('role', 'CUSTOMER')->update(['role' => 'BUYER']);

        if (DB::connection()->getDriverName() !== 'mysql') {
            return;
        }

        DB::statement(
            "ALTER TABLE users MODIFY role ENUM('ADMIN', 'SELLER', 'BUYER') NOT NULL DEFAULT 'BUYER'",
        );

        $hasRoleIndex = DB::selectOne("SHOW INDEX FROM users WHERE Key_name = 'users_role_index'");

        if (! $hasRoleIndex) {
            DB::statement('ALTER TABLE users ADD INDEX users_role_index (role)');
        }
    }

    public function down(): void
    {
        if (! Schema::hasTable('users')) {
            return;
        }

        if (DB::connection()->getDriverName() === 'mysql') {
            // Longgarkan enum dulu agar peran baru bisa dipetakan ke CUSTOMER.
            DB::statement(
                "ALTER TABLE users MODIFY role ENUM('ADMIN', 'CUSTOMER', 'SELLER', 'BUYER') NOT NULL DEFAULT 'CUSTOMER'",
            );
        }

        DB::table('users')->whereIn('role', ['SELLER', 'BUYER'])->update(['role' => 'CUSTOMER']);

        if (DB::connection()->getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE users DROP INDEX users_role_index');
            DB::statement(
                "ALTER TABLE users MODIFY role ENUM('ADMIN', 'CUSTOMER') NOT NULL DEFAULT 'CUSTOMER'",
            );
        }
    }
};

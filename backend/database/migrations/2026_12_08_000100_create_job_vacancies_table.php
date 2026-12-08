<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('job_vacancies')) {
            return;
        }

        Schema::create('job_vacancies', function (Blueprint $table): void {
            $table->integer('id')->autoIncrement()->primary();
            $table->integer('storeId');
            $table->integer('createdById');
            $table->string('title', 140);
            $table->string('slug', 160)->unique();
            $table->text('description');
            $table->text('requirements')->nullable();
            $table->string('location', 160);
            $table->enum('employmentType', ['FULL_TIME', 'PART_TIME', 'FREELANCE', 'CONTRACT']);
            $table->integer('positionsAvailable')->default(1);
            $table->integer('salaryMin')->nullable();
            $table->integer('salaryMax')->nullable();
            $table->date('applicationDeadline')->nullable();
            $table->string('contactInfo', 160)->nullable();
            $table->text('howToApply')->nullable();
            $table->enum('status', ['DRAFT', 'PUBLISHED', 'CLOSED'])->default('DRAFT');
            $table->dateTime('publishedAt', 3)->nullable();
            $table->text('moderationNote')->nullable();
            $table->integer('moderatedById')->nullable();
            $table->dateTime('moderatedAt', 3)->nullable();
            $table->dateTime('createdAt', 3)->useCurrent();
            $table->dateTime('updatedAt', 3)->useCurrent()->useCurrentOnUpdate();

            $table->index(['status', 'createdAt']);
            $table->index('storeId');
            $table->index('employmentType');
            $table->index('location');

            $table->foreign('storeId')->references('id')->on('stores')->cascadeOnDelete();
            $table->foreign('createdById')->references('id')->on('users')->cascadeOnDelete();
            $table->foreign('moderatedById')->references('id')->on('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('job_vacancies');
    }
};

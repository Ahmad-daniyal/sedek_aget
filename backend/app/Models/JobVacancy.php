<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JobVacancy extends Model
{
    use HasFactory;

    public const STATUS_DRAFT = 'DRAFT';

    public const STATUS_PUBLISHED = 'PUBLISHED';

    public const STATUS_CLOSED = 'CLOSED';

    public const EMPLOYMENT_TYPES = ['FULL_TIME', 'PART_TIME', 'FREELANCE', 'CONTRACT'];

    protected $table = 'job_vacancies';

    public const CREATED_AT = 'createdAt';

    public const UPDATED_AT = 'updatedAt';

    protected $fillable = [
        'storeId',
        'createdById',
        'title',
        'slug',
        'description',
        'requirements',
        'location',
        'employmentType',
        'positionsAvailable',
        'salaryMin',
        'salaryMax',
        'applicationDeadline',
        'contactInfo',
        'howToApply',
        'status',
        'publishedAt',
        'moderationNote',
        'moderatedById',
        'moderatedAt',
    ];

    protected function casts(): array
    {
        return [
            'positionsAvailable' => 'integer',
            'salaryMin' => 'integer',
            'salaryMax' => 'integer',
            'applicationDeadline' => 'date',
            'publishedAt' => 'datetime',
            'moderatedAt' => 'datetime',
        ];
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class, 'storeId');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'createdById');
    }

    public function moderator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'moderatedById');
    }

    public function isPublished(): bool
    {
        return $this->status === self::STATUS_PUBLISHED;
    }
}

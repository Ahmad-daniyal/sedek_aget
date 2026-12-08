<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateUserRoleRequest;
use App\Http\Resources\AdminUserResource;
use App\Models\User;
use App\Services\UserManagementService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function __construct(private readonly UserManagementService $userService) {}

    public function index(Request $request): JsonResponse
    {
        $users = $this->userService->list($request->only(['q', 'role']));

        return ApiResponse::paginated($users, AdminUserResource::class);
    }

    public function updateRole(UpdateUserRoleRequest $request, User $user): JsonResponse
    {
        $updated = $this->userService->updateRole($user, $request->validated('role'));

        return ApiResponse::ok(['user' => AdminUserResource::make($updated)->resolve()]);
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Tymon\JWTAuth\JWTGuard;

class AuthController extends Controller
{
    /**
     * @return JWTGuard
     */
    private function jwtAuth(): JWTGuard
    {
        /** @var JWTGuard $guard */
        $guard = auth('api');
        return $guard;
    }

    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create($request->validated());

        $token = $this->jwtAuth()->login($user);

        return response()->json([
            'user' => new UserResource($user),
            'token' => $token,
            'type' => 'bearer',
            'expires' => $this->jwtAuth()->factory()->getTTL() * 60,
            'message' => 'User registered successfully',
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $credentials = $request->only('email', 'password');

        if (!$token = $this->jwtAuth()->attempt($credentials)) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        return $this->tokenResponse($token);
    }

    public function logout(): JsonResponse
    {
        $this->jwtAuth()->logout();

        return response()->json(['message' => 'Successfully logged out']);
    }

    public function refresh(): JsonResponse
    {
        return $this->tokenResponse($this->jwtAuth()->refresh());
    }

    public function me(): JsonResponse
    {
        /** @var User $user */
        $user = $this->jwtAuth()->user();
        return response()->json([
            'data' => new UserResource($user),
        ]);
    }

    private function tokenResponse(string $token): JsonResponse
    {
        /** @var User $user */
        $user = $this->jwtAuth()->user();
        return response()->json([
            'token' => $token,
            'type' => 'bearer',
            'expires' => $this->jwtAuth()->factory()->getTTL() * 60,
            'user' => new UserResource($user),
        ]);
    }
}

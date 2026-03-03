<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class UserController extends Controller
{
    public function index(): JsonResponse
    {
        $users = User::select('id', 'name', 'email', 'avatar')
            ->orderBy('name')
            ->get();

        return response()->json(['data' => UserResource::collection($users)]);
    }

    public function show(User $user): JsonResponse
    {
        return response()->json(['data' => new UserResource($user)]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'avatar' => 'sometimes|nullable|string|max:500',
        ]);

        /** @var User $user */
        $user = auth()->user();
        $user->update($validated);

        return response()->json([
            'data' => new UserResource($user),
            'message' => 'Profile updated successfully',
        ]);
    }

    public function updatePassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'current_password' => 'required|string',
            'password' => ['required', 'string', 'confirmed', Password::min(8)],
        ]);

        /** @var User $user */
        $user = auth()->user();

        if (!Hash::check($validated['current_password'], $user->password)) {
            return response()->json([
                'message' => 'Le mot de passe actuel est incorrect',
                'errors' => ['current_password' => ['Le mot de passe actuel est incorrect']]
            ], 422);
        }

        $user->update([
            'password' => Hash::make($validated['password']),
        ]);

        return response()->json([
            'message' => 'Mot de passe modifié avec succès',
        ]);
    }

    public function deleteAccount(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'password' => 'required|string',
        ]);

        /** @var User $user */
        $user = auth()->user();

        if (!Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'Mot de passe incorrect',
                'errors' => ['password' => ['Mot de passe incorrect']]
            ], 422);
        }

        // Supprimer les tâches créées par l'utilisateur
        $user->createdTasks()->delete();

        // Retirer l'utilisateur des assignations
        $user->assignedTasks()->detach();

        // Supprimer les projets de l'utilisateur
        $user->projects()->delete();

        // Supprimer le compte
        $user->delete();

        return response()->json([
            'message' => 'Compte supprimé avec succès',
        ]);
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Project\StoreProjectRequest;
use App\Http\Requests\Project\UpdateProjectRequest;
use App\Http\Resources\ProjectCollection;
use App\Http\Resources\ProjectResource;
use App\Http\Resources\UserResource;
use App\Models\Project;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $projects = Project::where('owner_id', auth()->id())
            ->withCount([
                'tasks',
                'tasks as completed_tasks_count' => fn($q) => $q->where('status', 'completed'),
            ])
            ->with(['tasks.assignees:id,name'])
            ->orderBy('created_at', 'desc')
            ->paginate(15);

        return response()->json(new ProjectCollection($projects));
    }

    public function store(StoreProjectRequest $request): JsonResponse
    {
        $project = Project::create([
            ...$request->validated(),
            'owner_id' => auth()->id(),
        ]);

        return response()->json([
            'data' => new ProjectResource($project),
            'message' => 'Project created successfully',
        ], 201);
    }

    public function show(Project $project): JsonResponse
    {
        $this->authorizeProjectView($project);

        $project->load(['tasks.assignees', 'tasks.creator', 'owner']);

        return response()->json(['data' => new ProjectResource($project)]);
    }

    public function update(UpdateProjectRequest $request, Project $project): JsonResponse
    {
        $this->authorizeProject($project);

        $project->update($request->validated());

        return response()->json([
            'data' => new ProjectResource($project),
            'message' => 'Project updated successfully',
        ]);
    }

    public function destroy(Project $project): JsonResponse
    {
        $this->authorizeProject($project);

        $project->delete();

        return response()->json(['message' => 'Project deleted successfully']);
    }

    /**
     * Vérifie si l'utilisateur peut voir le projet (propriétaire OU assigné à une tâche)
     */
    private function authorizeProjectView(Project $project): void
    {
        $userId = auth()->id();

        // Le propriétaire peut toujours voir
        if ($project->owner_id === $userId) {
            return;
        }

        // Vérifier si l'utilisateur est assigné à au moins une tâche du projet
        $isAssigned = $project->tasks()
            ->whereHas('assignees', fn($q) => $q->where('users.id', $userId))
            ->exists();

        if (!$isAssigned) {
            abort(403, 'You do not have permission to view this project');
        }
    }

    /**
     * Vérifie si l'utilisateur est propriétaire du projet (pour modification/suppression)
     */
    private function authorizeProject(Project $project): void
    {
        if ($project->owner_id !== auth()->id()) {
            abort(403, 'You do not own this project');
        }
    }
}

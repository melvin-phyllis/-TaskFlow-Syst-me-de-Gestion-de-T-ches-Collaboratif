<?php

namespace App\Http\Resources;

use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Project
 */
class ProjectResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'color' => $this->color,
            'status' => $this->status,
            'owner' => new UserResource($this->whenLoaded('owner')),
            'tasks' => TaskResource::collection($this->whenLoaded('tasks')),
            'tasks_count' => $this->tasks_count ?? 0,
            'completed_tasks_count' => $this->completed_tasks_count ?? 0,
            'members' => $this->whenLoaded(
                'tasks',
                fn() =>
                collect($this->tasks)
                    ->flatMap(fn($t) => $t->assignees ?? collect())
                    ->unique('id')
                    ->take(4)
                    ->map(fn($u) => ['id' => $u->id, 'name' => $u->name])
                    ->values()
                ,
                []
            ),
            'created_at' => $this->created_at->toIso8601String(),
            'updated_at' => $this->updated_at->toIso8601String(),
        ];
    }
}

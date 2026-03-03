<?php

namespace App\Http\Resources;

use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Task
 */
class TaskResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'status' => $this->status,
            'priority' => $this->priority,
            'due_date' => $this->due_date?->toIso8601String(),
            'is_overdue' => $this->due_date?->isPast()
                && !in_array($this->status, ['completed', 'cancelled']),
            'position' => $this->position,
            'project' => new ProjectResource($this->whenLoaded('project')),
            'creator' => new UserResource($this->whenLoaded('creator')),
            'assignees' => UserResource::collection($this->whenLoaded('assignees')),
            'completed_by' => new UserResource($this->whenLoaded('completedBy')),
            'completed_at' => $this->completed_at?->toIso8601String(),
            'can_edit' => auth()->id() === $this->created_by
                || auth()->id() === $this->project?->owner_id,
            'can_update_status' => auth()->id() === $this->created_by
                || auth()->id() === $this->project?->owner_id
                || $this->assignees->contains('id', auth()->id()),
            'created_at' => $this->created_at->toIso8601String(),
            'updated_at' => $this->updated_at->toIso8601String(),
        ];
    }
}

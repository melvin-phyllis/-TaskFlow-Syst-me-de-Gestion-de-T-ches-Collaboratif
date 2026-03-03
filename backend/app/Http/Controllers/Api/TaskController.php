<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Task\StoreTaskRequest;
use App\Http\Requests\Task\UpdateTaskRequest;
use App\Http\Resources\TaskCollection;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Task::with(['project', 'assignees', 'creator', 'completedBy'])
            ->where(function ($q) {
                $q->whereHas('project', fn($q) => $q->where('owner_id', auth()->id()))
                    ->orWhereHas('assignees', fn($q) => $q->where('users.id', auth()->id()));
            });

        if ($request->filled('status')) {
            $query->byStatus($request->status);
        }

        if ($request->filled('priority')) {
            $query->byPriority($request->priority);
        }

        if ($request->filled('project_id')) {
            $query->where('project_id', $request->project_id);
        }

        $tasks = $query->orderBy('position')->orderBy('due_date')->paginate(15);

        return response()->json(new TaskCollection($tasks));
    }

    public function store(StoreTaskRequest $request): JsonResponse
    {
        $task = Task::create([
            ...$request->safe()->except('assignee_ids'),
            'created_by' => auth()->id(),
        ]);

        if ($request->filled('assignee_ids')) {
            $task->assignees()->attach(
                collect($request->assignee_ids)
                    ->mapWithKeys(fn($id) => [$id => ['assigned_at' => now()]])
                    ->toArray()
            );
        }

        $task->load(['project', 'assignees', 'creator', 'completedBy']);

        return response()->json([
            'data' => new TaskResource($task),
            'message' => 'Task created successfully',
        ], 201);
    }

    public function show(Task $task): JsonResponse
    {
        $this->authorize('view', $task);

        $task->load(['project', 'assignees', 'creator', 'completedBy']);

        return response()->json(['data' => new TaskResource($task)]);
    }

    public function update(UpdateTaskRequest $request, Task $task): JsonResponse
    {
        $this->authorize('update', $task);

        if ($task->status === 'completed') {
            return response()->json(['message' => 'A completed task cannot be modified.'], 403);
        }

        $task->update($request->safe()->except('assignee_ids'));

        if ($request->has('assignee_ids')) {
            $task->assignees()->sync(
                collect($request->assignee_ids)
                    ->mapWithKeys(fn($id) => [$id => ['assigned_at' => now()]])
                    ->toArray()
            );
        }

        $task->load(['project', 'assignees', 'creator', 'completedBy']);

        return response()->json([
            'data' => new TaskResource($task),
            'message' => 'Task updated successfully',
        ]);
    }

    public function updateStatus(Request $request, Task $task): JsonResponse
    {
        $this->authorize('updateStatus', $task);

        $request->validate([
            'status' => 'required|in:pending,in_progress,review,completed,cancelled',
        ]);

        $task->update([
            'status' => $request->status,
            'completed_by' => $request->status === 'completed' ? auth()->id() : null,
            'completed_at' => $request->status === 'completed' ? now() : null,
        ]);

        $task->load(['project', 'assignees', 'creator', 'completedBy']);

        return response()->json([
            'data' => new TaskResource($task),
            'message' => 'Task status updated',
        ]);
    }

    public function destroy(Task $task): JsonResponse
    {
        $this->authorize('delete', $task);

        if ($task->status === 'completed') {
            return response()->json(['message' => 'A completed task cannot be deleted.'], 403);
        }

        $task->delete();

        return response()->json(['message' => 'Task deleted successfully']);
    }

    public function assign(Request $request, Task $task): JsonResponse
    {
        $this->authorize('assign', $task);

        if ($task->status === 'completed') {
            return response()->json(['message' => 'Cannot modify assignees of a completed task.'], 403);
        }

        $request->validate([
            'user_ids' => 'required|array',
            'user_ids.*' => 'exists:users,id',
        ]);

        $task->assignees()->syncWithoutDetaching(
            collect($request->user_ids)
                ->mapWithKeys(fn($id) => [$id => ['assigned_at' => now()]])
                ->toArray()
        );

        $task->load(['project', 'assignees', 'creator', 'completedBy']);

        return response()->json([
            'data' => new TaskResource($task),
            'message' => 'Users assigned to task',
        ]);
    }

    public function removeAssignee(Task $task, int $userId): JsonResponse
    {
        $this->authorize('assign', $task);

        if ($task->status === 'completed') {
            return response()->json(['message' => 'Cannot modify assignees of a completed task.'], 403);
        }

        $task->assignees()->detach($userId);

        return response()->json(['message' => 'Assignee removed from task']);
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TaskResource;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $userId = auth()->id();

        $tasks = Task::with(['project', 'assignees', 'creator', 'completedBy'])
            ->where(function ($q) use ($userId) {
                $q->whereHas('project', fn($q) => $q->where('owner_id', $userId))
                  ->orWhereHas('assignees', fn($q) => $q->where('users.id', $userId));
            })
            ->get();

        $total      = $tasks->count();
        $byStatus   = $tasks->groupBy('status')->map->count();
        $byPriority = $tasks->groupBy('priority')->map->count();
        $overdue    = $tasks->filter(fn($t) =>
            $t->due_date && $t->due_date->isPast()
            && ! in_array($t->status, ['completed', 'cancelled'])
        )->count();

        $recent = $tasks->sortByDesc('created_at')->take(5)->values();

        $recentProjects = Project::where('owner_id', $userId)
            ->withCount([
                'tasks',
                'tasks as completed_tasks_count' => fn($q) => $q->where('status', 'completed'),
            ])
            ->with(['tasks.assignees:id,name', 'owner:id,name'])
            ->latest()
            ->take(3)
            ->get()
            ->map(fn($p) => [
                'id'              => $p->id,
                'name'            => $p->name,
                'description'     => $p->description,
                'color'           => $p->color,
                'status'          => $p->status,
                'total_tasks'     => $p->tasks_count,
                'completed_tasks' => $p->completed_tasks_count,
                'progress'        => $p->tasks_count > 0
                    ? (int) round(($p->completed_tasks_count / $p->tasks_count) * 100)
                    : 0,
                'owner'           => ['id' => $p->owner->id, 'name' => $p->owner->name],
                'members'         => $p->tasks
                    ->flatMap(fn($t) => $t->assignees)
                    ->unique('id')
                    ->take(4)
                    ->map(fn($u) => ['id' => $u->id, 'name' => $u->name])
                    ->values(),
            ]);

        return response()->json([
            'data' => [
                'total'            => $total,
                'by_status'        => $byStatus,
                'by_priority'      => $byPriority,
                'overdue'          => $overdue,
                'recent_tasks'     => TaskResource::collection($recent),
                'recent_projects'  => $recentProjects,
            ],
        ]);
    }
}

<?php

namespace Tests\Feature\Task;

use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

class TaskCreationTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private Project $project;
    private string $token;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user    = User::factory()->create();
        $this->project = Project::factory()->create(['owner_id' => $this->user->id]);
        $this->token   = JWTAuth::fromUser($this->user);
    }

    public function test_authenticated_user_can_create_a_task(): void
    {
        $payload = [
            'title'       => 'Implement login page',
            'description' => 'Create the Angular login component with Reactive Forms',
            'status'      => 'pending',
            'priority'    => 'high',
            'due_date'    => now()->addDays(7)->toDateTimeString(),
            'project_id'  => $this->project->id,
        ];

        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/tasks', $payload);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'data' => [
                    'id', 'title', 'description',
                    'status', 'priority', 'due_date',
                    'project', 'creator', 'assignees',
                    'created_at', 'updated_at',
                ],
                'message',
            ])
            ->assertJsonPath('data.title', 'Implement login page')
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.priority', 'high')
            ->assertJsonPath('message', 'Task created successfully');

        $this->assertDatabaseHas('tasks', [
            'title'      => 'Implement login page',
            'project_id' => $this->project->id,
            'created_by' => $this->user->id,
        ]);
    }

    public function test_unauthenticated_user_cannot_create_task(): void
    {
        $response = $this->postJson('/api/tasks', [
            'title'      => 'Unauthorized task',
            'project_id' => $this->project->id,
        ]);

        $response->assertStatus(401);
    }

    public function test_task_creation_requires_title(): void
    {
        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/tasks', [
                'project_id' => $this->project->id,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['title']);
    }

    public function test_task_creation_requires_valid_project(): void
    {
        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/tasks', [
                'title'      => 'Test Task',
                'project_id' => 99999,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['project_id']);
    }

    public function test_task_can_be_created_with_assignees(): void
    {
        $assignee = User::factory()->create();

        $response = $this->withHeader('Authorization', "Bearer {$this->token}")
            ->postJson('/api/tasks', [
                'title'        => 'Task with assignees',
                'project_id'   => $this->project->id,
                'assignee_ids' => [$assignee->id],
            ]);

        $response->assertStatus(201);

        $taskId = $response->json('data.id');
        $this->assertDatabaseHas('task_user', [
            'task_id' => $taskId,
            'user_id' => $assignee->id,
        ]);
    }
}

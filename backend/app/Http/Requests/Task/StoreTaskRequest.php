<?php

namespace App\Http\Requests\Task;

use Illuminate\Foundation\Http\FormRequest;

/**
 * @property string $title
 * @property string|null $description
 * @property string|null $status
 * @property string|null $priority
 * @property string|null $due_date
 * @property int $project_id
 * @property int|null $position
 * @property array<int>|null $assignee_ids
 */
class StoreTaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
            'status' => ['sometimes', 'in:pending,in_progress,review,completed,cancelled'],
            'priority' => ['sometimes', 'in:low,medium,high,critical'],
            'due_date' => ['nullable', 'date', 'after:now'],
            'project_id' => ['required', 'exists:projects,id'],
            'position' => ['sometimes', 'integer', 'min:0'],
            'assignee_ids' => ['sometimes', 'array'],
            'assignee_ids.*' => ['exists:users,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'project_id.required' => 'A project must be selected.',
            'project_id.exists' => 'The selected project does not exist.',
            'due_date.after' => 'Due date must be a future date.',
        ];
    }
}

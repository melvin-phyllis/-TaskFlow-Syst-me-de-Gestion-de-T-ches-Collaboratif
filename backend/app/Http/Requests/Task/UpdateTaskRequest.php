<?php

namespace App\Http\Requests\Task;

use Illuminate\Foundation\Http\FormRequest;

/**
 * @property string|null $title
 * @property string|null $description
 * @property string|null $status
 * @property string|null $priority
 * @property string|null $due_date
 * @property int|null $project_id
 * @property int|null $position
 * @property array<int>|null $assignee_ids
 */
class UpdateTaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
            'status' => ['sometimes', 'in:pending,in_progress,review,completed,cancelled'],
            'priority' => ['sometimes', 'in:low,medium,high,critical'],
            'due_date' => ['nullable', 'date'],
            'project_id' => ['sometimes', 'exists:projects,id'],
            'position' => ['sometimes', 'integer', 'min:0'],
            'assignee_ids' => ['sometimes', 'nullable', 'array'],
            'assignee_ids.*' => ['exists:users,id'],
        ];
    }
}

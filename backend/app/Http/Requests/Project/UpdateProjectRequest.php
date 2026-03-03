<?php

namespace App\Http\Requests\Project;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name'        => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
            'color'       => ['sometimes', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'status'      => ['sometimes', 'in:active,archived,completed'],
        ];
    }
}

<?php

namespace App\Policies;

use App\Models\Task;
use App\Models\User;

class TaskPolicy
{
    /**
     * Créateur OU propriétaire du projet peut modifier/supprimer.
     */
    private function isAuthorized(User $user, Task $task): bool
    {
        return $user->id === $task->created_by
            || $user->id === $task->project?->owner_id;
    }

    /**
     * Propriétaire du projet, créateur ou assigné peut voir la tâche.
     */
    public function view(User $user, Task $task): bool
    {
        return $this->isAuthorized($user, $task)
            || $task->assignees->contains('id', $user->id);
    }

    public function update(User $user, Task $task): bool
    {
        return $this->isAuthorized($user, $task);
    }

    public function delete(User $user, Task $task): bool
    {
        return $this->isAuthorized($user, $task);
    }

    /**
     * Créateur, chef de projet OU utilisateur assigné peut changer le statut.
     */
    public function updateStatus(User $user, Task $task): bool
    {
        return $this->isAuthorized($user, $task)
            || $task->assignees->contains('id', $user->id);
    }

    /**
     * Seul le propriétaire du projet ou le créateur de la tâche peut assigner/retirer des utilisateurs.
     */
    public function assign(User $user, Task $task): bool
    {
        return $this->isAuthorized($user, $task);
    }
}

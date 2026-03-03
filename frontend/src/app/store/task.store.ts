import { Injectable, signal, computed } from '@angular/core';
import { Task, TaskStatus, TaskPriority } from '../core/models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskStore {
  private _tasks = signal<Task[]>([]);
  private _filterStatus = signal<TaskStatus | 'all'>('all');
  private _filterPriority = signal<TaskPriority | 'all'>('all');
  private _filterSearch = signal('');
  private _filterProject = signal<number | 'all'>('all');
  private _filterOwnership = signal<'all' | 'created' | 'assigned'>('all');
  private _currentUserId = signal<number | null>(null);
  private _loading = signal(false);

  readonly tasks = this._tasks.asReadonly();
  readonly loading = this._loading.asReadonly();

  readonly filteredTasks = computed(() => {
    let tasks = this._tasks();

    if (this._filterStatus() !== 'all') {
      tasks = tasks.filter(t => t.status === this._filterStatus());
    }
    if (this._filterPriority() !== 'all') {
      tasks = tasks.filter(t => t.priority === this._filterPriority());
    }
    if (this._filterSearch()) {
      const q = this._filterSearch().toLowerCase();
      tasks = tasks.filter(t => t.title.toLowerCase().includes(q));
    }
    if (this._filterProject() !== 'all') {
      tasks = tasks.filter(t => t.project?.id === this._filterProject());
    }

    const userId = this._currentUserId();
    if (this._filterOwnership() === 'created' && userId) {
      tasks = tasks.filter(t => t.creator?.id === userId);
    } else if (this._filterOwnership() === 'assigned' && userId) {
      tasks = tasks.filter(t => t.assignees?.some(a => a.id === userId));
    }

    return tasks;
  });

  readonly tasksByStatus = computed(() => {
    const tasks = this.filteredTasks();
    const statuses: TaskStatus[] = ['pending', 'in_progress', 'review', 'completed', 'cancelled'];
    return statuses.reduce((acc, status) => {
      acc[status] = tasks.filter(t => t.status === status);
      return acc;
    }, {} as Record<TaskStatus, Task[]>);
  });

  readonly taskSummary = computed(() => {
    const tasks = this._tasks();
    return {
      total: tasks.length,
      pending: tasks.filter(t => t.status === 'pending').length,
      inProgress: tasks.filter(t => t.status === 'in_progress').length,
      review: tasks.filter(t => t.status === 'review').length,
      completed: tasks.filter(t => t.status === 'completed').length,
      overdue: tasks.filter(
        t => t.due_date
          && new Date(t.due_date) < new Date()
          && !['completed', 'cancelled'].includes(t.status)
      ).length,
    };
  });

  setTasks(tasks: Task[]): void { this._tasks.set(tasks); }
  setLoading(val: boolean): void { this._loading.set(val); }
  setFilterStatus(s: TaskStatus | 'all'): void { this._filterStatus.set(s); }
  setFilterPriority(p: TaskPriority | 'all'): void { this._filterPriority.set(p); }
  setFilterSearch(q: string): void { this._filterSearch.set(q); }
  setFilterProject(id: number | 'all'): void { this._filterProject.set(id); }
  setFilterOwnership(val: 'all' | 'created' | 'assigned'): void { this._filterOwnership.set(val); }
  setCurrentUserId(id: number): void { this._currentUserId.set(id); }

  addTask(task: Task): void {
    this._tasks.update(tasks => [task, ...tasks]);
  }

  updateTask(updated: Task): void {
    this._tasks.update(tasks =>
      tasks.map(t => t.id === updated.id ? updated : t)
    );
  }

  removeTask(id: number): void {
    this._tasks.update(tasks => tasks.filter(t => t.id !== id));
  }
}

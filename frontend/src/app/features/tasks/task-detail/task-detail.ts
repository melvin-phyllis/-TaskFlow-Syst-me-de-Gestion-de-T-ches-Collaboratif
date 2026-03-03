import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Task, TaskStatus } from '../../../core/models/task.model';
import { TaskService } from '../../../core/services/task.service';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { LayoutComponent } from '../../../shared/components/layout/layout.component';
import { AuthStore } from '../../../store/auth.store';
import { TaskStore } from '../../../store/task.store';
import { TaskFormComponent } from '../task-form/task-form.component';

@Component({
  selector: 'app-task-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, LayoutComponent, TaskFormComponent, ConfirmModalComponent],
  templateUrl: './task-detail.html',
})
export class TaskDetail implements OnInit {
  id = input.required<string>();

  private taskService = inject(TaskService);
  private taskStore = inject(TaskStore);
  private router = inject(Router);
  authStore = inject(AuthStore);

  task = signal<Task | null>(null);
  loading = signal(true);
  error = signal('');
  updatingStatus = signal(false);
  showEditForm = signal(false);
  showDeleteModal = signal(false);

  readonly statuses: { value: TaskStatus; label: string }[] = [
    { value: 'pending', label: 'À faire' },
    { value: 'in_progress', label: 'En cours' },
    { value: 'review', label: 'En révision' },
    { value: 'completed', label: 'Terminée' },
    { value: 'cancelled', label: 'Annulée' },
  ];

  ngOnInit(): void {
    const taskId = parseInt(this.id());
    this.taskService.getTask(taskId).subscribe({
      next: task => {
        this.task.set(task);
        this.loading.set(false);
      },
      error: err => {
        this.loading.set(false);
        if (err.status === 403) {
          this.error.set('You do not have permission to view this task.');
        } else if (err.status === 404) {
          this.error.set('Task not found.');
        } else {
          this.error.set('Failed to load task.');
        }
      },
    });
  }

  onStatusChange(event: Event): void {
    const status = (event.target as HTMLSelectElement).value as TaskStatus;
    const task = this.task();
    if (!task) return;
    this.updatingStatus.set(true);
    this.taskService.updateStatus(task.id, status).subscribe({
      next: updated => {
        this.task.set(updated);
        this.taskStore.updateTask(updated);
        this.updatingStatus.set(false);
      },
      error: () => this.updatingStatus.set(false),
    });
  }

  onTaskUpdated(updated: Task): void {
    this.task.set(updated);
    this.showEditForm.set(false);
  }

  deleteTask(): void {
    const task = this.task();
    if (!task) return;
    this.taskService.deleteTask(task.id).subscribe({
      next: () => {
        this.taskStore.removeTask(task.id);
        this.router.navigate(['/tasks']);
      },
    });
  }

  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  getStatusColor(status: string): string {
    const map: Record<string, string> = {
      pending: 'text-gray-600 bg-gray-100 border-gray-200',
      in_progress: 'text-blue-600 bg-blue-50 border-blue-200',
      review: 'text-amber-600 bg-amber-50 border-amber-200',
      completed: 'text-emerald-600 bg-emerald-50 border-emerald-200',
      cancelled: 'text-red-600 bg-red-50 border-red-200',
    };
    return map[status] ?? 'text-gray-600 bg-gray-100 border-gray-200';
  }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      pending: 'À faire',
      in_progress: 'En cours',
      review: 'En révision',
      completed: 'Terminée',
      cancelled: 'Annulée',
    };
    return map[status] ?? status;
  }

  getPriorityColor(priority: string): string {
    const map: Record<string, string> = {
      low: 'text-blue-600 bg-blue-50 border-blue-200',
      medium: 'text-amber-600 bg-amber-50 border-amber-200',
      high: 'text-rose-600 bg-rose-50 border-rose-200',
      critical: 'text-red-600 bg-red-50 border-red-200',
    };
    return map[priority] ?? 'text-gray-600 bg-gray-100 border-gray-200';
  }

  getPriorityLabel(priority: string): string {
    const map: Record<string, string> = {
      low: 'Basse',
      medium: 'Moyenne',
      high: 'Haute',
      critical: 'Critique',
    };
    return map[priority] ?? priority;
  }

  isOverdue(task: Task): boolean {
    if (!task.due_date) return false;
    return new Date(task.due_date) < new Date() && !['completed', 'cancelled'].includes(task.status);
  }
}

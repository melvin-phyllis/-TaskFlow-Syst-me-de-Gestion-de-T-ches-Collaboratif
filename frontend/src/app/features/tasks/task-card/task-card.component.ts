import { Component, inject, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Task, TaskStatus } from '../../../core/models/task.model';
import { TaskService } from '../../../core/services/task.service';
import { TaskStore } from '../../../store/task.store';
import { AuthStore } from '../../../store/auth.store';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule, ConfirmModalComponent],
  templateUrl: './task-card.component.html',
})
export class TaskCardComponent {
  task = input.required<Task>();

  private taskService = inject(TaskService);
  private taskStore = inject(TaskStore);
  private router = inject(Router);
  authStore = inject(AuthStore);
  showDeleteModal = signal(false);

  navigateToTask(): void {
    this.router.navigate(['/tasks', this.task().id]);
  }

  isCurrentUser = (user: { id: number }): boolean =>
    user.id === this.authStore.user()?.id;

  statuses: { value: TaskStatus; label: string }[] = [
    { value: 'pending', label: 'En attente' },
    { value: 'in_progress', label: 'En cours' },
    { value: 'review', label: 'Révision' },
    { value: 'completed', label: 'Terminé' },
    { value: 'cancelled', label: 'Annulé' },
  ];

  onStatusChange(event: Event): void {
    const status = (event.target as HTMLSelectElement).value as TaskStatus;
    this.taskService.updateStatus(this.task().id, status).subscribe({
      next: updated => this.taskStore.updateTask(updated),
    });
  }

  deleteTask(): void {
    this.taskService.deleteTask(this.task().id).subscribe({
      next: () => this.taskStore.removeTask(this.task().id),
    });
  }

  getPriorityLabel(): string {
    const map: Record<string, string> = { low: 'Basse', medium: 'Moyenne', high: 'Haute', critical: 'Critique' };
    return map[this.task().priority] ?? 'Moyenne';
  }

  getPriorityClasses(): string {
    const map: Record<string, string> = {
      low: 'bg-emerald-50 text-emerald-600 ring-emerald-200',
      medium: 'bg-amber-50 text-amber-600 ring-amber-200',
      high: 'bg-orange-50 text-orange-600 ring-orange-200',
      critical: 'bg-red-50 text-red-600 ring-red-200',
    };
    return map[this.task().priority] ?? 'bg-gray-100 text-gray-600 ring-gray-200';
  }

  getStatusClasses(): string {
    const map: Record<string, string> = {
      pending: 'bg-gray-100 text-gray-600',
      in_progress: 'bg-blue-50 text-blue-600',
      review: 'bg-purple-50 text-purple-600',
      completed: 'bg-emerald-50 text-emerald-600',
      cancelled: 'bg-red-50 text-red-500',
    };
    return map[this.task().status] ?? 'bg-gray-100 text-gray-600';
  }
}

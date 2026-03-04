import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TaskPriority, TaskStatus } from '../../../core/models/task.model';
import { TaskService } from '../../../core/services/task.service';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { LayoutComponent } from '../../../shared/components/layout/layout.component';
import { AuthStore } from '../../../store/auth.store';
import { TaskStore } from '../../../store/task.store';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LayoutComponent, ConfirmModalComponent],
  templateUrl: './task-list.component.html',
})
export class TaskListComponent implements OnInit {
  private taskService = inject(TaskService);
  private authStore = inject(AuthStore);
  private router = inject(Router);
  private toast = inject(ToastService);
  taskStore = inject(TaskStore);

  priorityFilter = new FormControl<TaskPriority | 'all'>('all');
  statusFilter = new FormControl<string>('all');
  ownershipFilter = new FormControl<'all' | 'created' | 'assigned'>('all');
  searchControl = new FormControl('');

  searchQuery = signal('');
  currentPage = signal(1);
  readonly pageSize = 8;

  // Actions menu
  openMenuId = signal<number | null>(null);
  taskToDelete = signal<{ id: number; title: string } | null>(null);
  deleting = signal(false);

  loading = this.taskStore.loading;
  summary = this.taskStore.taskSummary;

  searchFiltered = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    const tasks = this.taskStore.filteredTasks();
    if (!q) return tasks;
    return tasks.filter(t =>
      t.title.toLowerCase().includes(q) ||
      (t.project?.name ?? '').toLowerCase().includes(q)
    );
  });

  filteredCount = computed(() => this.searchFiltered().length);

  totalPages = computed(() => Math.max(1, Math.ceil(this.filteredCount() / this.pageSize)));

  pagedTasks = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.searchFiltered().slice(start, start + this.pageSize);
  });

  pages = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const result: (number | '...')[] = [];
    if (total <= 7) {
      for (let i = 1; i <= total; i++) result.push(i);
    } else {
      result.push(1);
      if (current > 3) result.push('...');
      for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) result.push(i);
      if (current < total - 2) result.push('...');
      result.push(total);
    }
    return result;
  });

  showingFrom = computed(() =>
    this.filteredCount() === 0 ? 0 : (this.currentPage() - 1) * this.pageSize + 1
  );
  showingTo = computed(() =>
    Math.min(this.currentPage() * this.pageSize, this.filteredCount())
  );

  statusOptions = [
    { value: 'all', label: 'Statut: Tous' },
    { value: 'pending', label: 'À faire' },
    { value: 'in_progress', label: 'En cours' },
    { value: 'review', label: 'En révision' },
    { value: 'completed', label: 'Terminée' },
    { value: 'cancelled', label: 'Annulée' },
  ];

  priorityOptions = [
    { value: 'all', label: 'Priorité: Toutes' },
    { value: 'low', label: 'Basse' },
    { value: 'medium', label: 'Moyenne' },
    { value: 'high', label: 'Haute' },
    { value: 'critical', label: 'Critique' },
  ];

  ownershipOptions = [
    { value: 'all', label: 'Mes tâches: Toutes' },
    { value: 'created', label: 'Créées par moi' },
    { value: 'assigned', label: 'Assignées à moi' },
  ];

  ngOnInit(): void {
    const user = this.authStore.user();
    if (user) this.taskStore.setCurrentUserId(user.id);

    this.loadTasks();

    this.searchControl.valueChanges.subscribe(v => {
      this.searchQuery.set(v ?? '');
      this.currentPage.set(1);
    });

    this.statusFilter.valueChanges.subscribe(val => {
      this.taskStore.setFilterStatus((val ?? 'all') as TaskStatus | 'all');
      this.currentPage.set(1);
    });

    this.priorityFilter.valueChanges.subscribe(val => {
      this.taskStore.setFilterPriority(val ?? 'all');
      this.currentPage.set(1);
    });

    this.ownershipFilter.valueChanges.subscribe(val => {
      this.taskStore.setFilterOwnership(val ?? 'all');
      this.currentPage.set(1);
    });
  }

  loadTasks(): void {
    this.taskStore.setLoading(true);
    this.taskService.getTasks().subscribe({
      next: tasks => {
        this.taskStore.setTasks(tasks);
        this.taskStore.setLoading(false);
      },
      error: () => this.taskStore.setLoading(false),
    });
  }

  navigateToTask(id: number): void {
    this.router.navigate(['/tasks', id]);
  }

  goToPage(page: number | '...'): void {
    if (typeof page === 'number') this.currentPage.set(page);
  }

  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  getStatusDot(status: string): string {
    const map: Record<string, string> = {
      pending: 'bg-gray-400',
      in_progress: 'bg-emerald-500',
      review: 'bg-amber-500',
      completed: 'bg-blue-500',
      cancelled: 'bg-red-500',
    };
    return map[status] ?? 'bg-gray-400';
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

  getPriorityClasses(priority: string): string {
    const map: Record<string, string> = {
      low: 'bg-gray-100 text-gray-600 border-gray-300',
      medium: 'bg-amber-50 text-amber-600 border-amber-300',
      high: 'bg-red-50 text-red-600 border-red-300',
      critical: 'bg-red-100 text-red-700 border-red-400',
    };
    return map[priority] ?? 'bg-gray-100 text-gray-600 border-gray-300';
  }

  getPriorityLabel(priority: string): string {
    const map: Record<string, string> = {
      low: 'Basse', medium: 'Moyenne', high: 'Haute', critical: 'Critique',
    };
    return map[priority] ?? priority;
  }

  // Actions menu handling
  toggleMenu(taskId: number, event: Event): void {
    event.stopPropagation();
    this.openMenuId.set(this.openMenuId() === taskId ? null : taskId);
  }

  @HostListener('document:click')
  closeMenu(): void {
    this.openMenuId.set(null);
  }

  editTask(taskId: number, event: Event): void {
    event.stopPropagation();
    this.openMenuId.set(null);
    this.router.navigate(['/tasks', taskId]);
  }

  confirmDelete(taskId: number, taskTitle: string, event: Event): void {
    event.stopPropagation();
    this.openMenuId.set(null);
    this.taskToDelete.set({ id: taskId, title: taskTitle });
  }

  deleteTask(): void {
    const task = this.taskToDelete();
    if (!task) return;

    this.deleting.set(true);
    this.taskService.deleteTask(task.id).subscribe({
      next: () => {
        this.taskStore.removeTask(task.id);
        this.taskToDelete.set(null);
        this.deleting.set(false);
        this.toast.success('Tâche supprimée');
      },
      error: () => {
        this.deleting.set(false);
        this.toast.error('Échec de la suppression');
      }
    });
  }

  cancelDelete(): void {
    this.taskToDelete.set(null);
  }
}

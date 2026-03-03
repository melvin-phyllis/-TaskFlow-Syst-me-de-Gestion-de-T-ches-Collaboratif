import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, input, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Project } from '../../../core/models/project.model';
import { Task, TaskPriority, TaskStatus } from '../../../core/models/task.model';
import { ProjectService } from '../../../core/services/project.service';
import { TaskService } from '../../../core/services/task.service';
import { LayoutComponent } from '../../../shared/components/layout/layout.component';
import { AuthStore } from '../../../store/auth.store';
import { TaskStore } from '../../../store/task.store';
import { TaskFormComponent } from '../../tasks/task-form/task-form.component';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, LayoutComponent, TaskFormComponent],
  templateUrl: './project-detail.component.html',
})
export class ProjectDetailComponent implements OnInit, OnDestroy {
  id = input.required<string>();

  private projectService = inject(ProjectService);
  private taskService = inject(TaskService);
  private router = inject(Router);
  taskStore = inject(TaskStore);
  authStore = inject(AuthStore);

  navigateToTask(taskId: number): void {
    this.router.navigate(['/tasks', taskId]);
  }

  project = signal<Project | null>(null);
  loading = signal(true);
  showTaskForm = signal(false);
  newTaskStatus = signal<string>('pending');
  errorMsg = signal('');

  // Filters locally for the board
  statusFilter = new FormControl<string>('all');
  priorityFilter = new FormControl<string>('all');
  assigneeFilter = new FormControl<string>('all');
  viewMode = signal<'kanban' | 'list'>('kanban');

  // Which Kanban columns to show (controlled by status filter)
  visibleStatuses = signal<string[]>(['pending', 'in_progress', 'review', 'completed']);

  // Drag & Drop state
  draggedTaskId = signal<number | null>(null);
  dragOverColumn = signal<string | null>(null);

  ngOnInit(): void {
    const projectId = parseInt(this.id());

    // Set project filter in store so taskStore only shows this project's tasks
    this.taskStore.setFilterProject(projectId);

    this.projectService.getProject(projectId).subscribe({
      next: p => {
        this.project.set(p);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        if (err.status === 403) {
          this.errorMsg.set('You do not have permission to view this project.');
        } else if (err.status === 404) {
          this.errorMsg.set('Project not found.');
        } else {
          this.errorMsg.set('Failed to load project.');
        }
      },
    });

    this.taskService.getTasks({ project_id: projectId }).subscribe({
      next: tasks => this.taskStore.setTasks(tasks),
    });

    // Handle status filter => control which columns are visible
    this.statusFilter.valueChanges.subscribe(val => {
      if (!val || val === 'all') {
        this.visibleStatuses.set(['pending', 'in_progress', 'review', 'completed']);
      } else {
        this.visibleStatuses.set([val]);
      }
    });

    // Handle priority filter => store-level filtering
    this.priorityFilter.valueChanges.subscribe(val => {
      this.taskStore.setFilterPriority((val ?? 'all') as TaskPriority | 'all');
    });

    // Handle assignee filter => store-level ownership filtering
    this.assigneeFilter.valueChanges.subscribe(val => {
      if (val === 'me') {
        const userId = this.authStore.user()?.id;
        if (userId) this.taskStore.setCurrentUserId(userId);
        this.taskStore.setFilterOwnership('assigned');
      } else {
        this.taskStore.setFilterOwnership('all');
      }
    });
  }

  ngOnDestroy(): void {
    // Reset filters when leaving project view
    this.taskStore.setFilterProject('all');
    this.taskStore.setFilterOwnership('all');
    this.taskStore.setFilterPriority('all');
  }

  openTaskForm(status: string): void {
    this.newTaskStatus.set(status);
    this.showTaskForm.set(true);
  }

  onTaskCreated(): void {
    this.showTaskForm.set(false);
    const projectId = parseInt(this.id());
    this.taskService.getTasks({ project_id: projectId }).subscribe({
      next: tasks => this.taskStore.setTasks(tasks),
    });
  }

  getInitials(name?: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  getPriorityColor(priority: string): string {
    const map: Record<string, string> = {
      low: 'text-blue-600 bg-blue-50 border border-blue-200',
      medium: 'text-amber-600 bg-amber-50 border border-amber-200',
      high: 'text-rose-600 bg-rose-50 border border-rose-200',
      critical: 'text-red-600 bg-red-50 border border-red-200',
    };
    return map[priority] ?? 'text-gray-600 bg-gray-100 border border-gray-200';
  }

  getPriorityLabel(priority: string): string {
    const map: Record<string, string> = {
      low: 'Basse',
      medium: 'Moyenne',
      high: 'Haute',
      critical: 'Critique',
    };
    return map[priority] ?? priority.toUpperCase();
  }

  isCurrentUser(user: { id: number }): boolean {
    return user.id === this.authStore.user()?.id;
  }

  onStatusChange(task: Task, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as TaskStatus;
    this.taskService.updateStatus(task.id, status).subscribe({
      next: updated => this.taskStore.updateTask(updated),
    });
  }

  isOverdue(task: Task): boolean {
    if (!task.due_date) return false;
    return new Date(task.due_date) < new Date() && !['completed', 'cancelled'].includes(task.status);
  }

  onDragStart(event: DragEvent, task: Task): void {
    if (task.status === 'completed') {
      event.preventDefault();
      return;
    }
    this.draggedTaskId.set(task.id);
    event.dataTransfer?.setData('text/plain', String(task.id));
  }

  onDragEnd(): void {
    this.draggedTaskId.set(null);
    this.dragOverColumn.set(null);
  }

  onDragOver(event: DragEvent, status: string): void {
    event.preventDefault();
    this.dragOverColumn.set(status);
  }

  onDragLeave(event: DragEvent, status: string): void {
    // Only clear if leaving the column entirely (not entering a child)
    const related = event.relatedTarget as Node | null;
    const col = (event.currentTarget as HTMLElement);
    if (!related || !col.contains(related)) {
      if (this.dragOverColumn() === status) {
        this.dragOverColumn.set(null);
      }
    }
  }

  onDrop(event: DragEvent, status: TaskStatus): void {
    event.preventDefault();
    this.dragOverColumn.set(null);
    const taskId = this.draggedTaskId();
    if (!taskId) return;

    const task = this.taskStore.tasks().find(t => t.id === taskId);
    if (!task || task.status === status || task.status === 'completed') {
      this.draggedTaskId.set(null);
      return;
    }

    this.taskService.updateStatus(taskId, status).subscribe({
      next: updated => this.taskStore.updateTask(updated),
    });
    this.draggedTaskId.set(null);
  }
}

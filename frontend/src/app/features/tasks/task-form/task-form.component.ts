import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task } from '../../../core/models/task.model';
import { User } from '../../../core/models/user.model';
import { TaskService } from '../../../core/services/task.service';
import { ToastService } from '../../../core/services/toast.service';
import { UserService } from '../../../core/services/user.service';
import { TaskStore } from '../../../store/task.store';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-form.component.html',
})
export class TaskFormComponent implements OnInit {
  projectId = input.required<number>();
  existingTask = input<Task | null>(null);
  initialStatus = input<string>('pending');
  taskCreated = output<Task>();
  taskUpdated = output<Task>();
  cancelled = output<void>();

  private fb = inject(FormBuilder);
  private taskService = inject(TaskService);
  private userService = inject(UserService);
  private taskStore = inject(TaskStore);
  private toast = inject(ToastService);

  users = signal<User[]>([]);
  submitting = signal(false);
  error = signal('');
  searchQuery = signal('');
  minDateTime = new Date().toISOString().slice(0, 16);

  filteredUsers = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    if (!query) return this.users();
    return this.users().filter(user =>
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query)
    );
  });

  form = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(255)]],
    description: [''],
    status: ['pending'],
    priority: ['medium'],
    due_date: [''],
    assignee_ids: [[] as number[]],
  });

  ngOnInit(): void {
    this.userService.getUsers().subscribe({
      next: users => this.users.set(users),
    });
    const t = this.existingTask();
    if (t) {
      this.form.patchValue({
        title: t.title,
        description: t.description ?? '',
        status: t.status,
        priority: t.priority,
        due_date: t.due_date ? t.due_date.slice(0, 16) : '',
        assignee_ids: t.assignees.map(u => u.id),
      });
    } else {
      this.form.patchValue({ status: this.initialStatus() });
    }
  }

  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  isAssigned(userId: number): boolean {
    const ids = this.form.get('assignee_ids')!.value as number[];
    return ids ? ids.includes(userId) : false;
  }

  assigneeCount(): number {
    const ids = this.form.get('assignee_ids')!.value as number[];
    return ids ? ids.length : 0;
  }

  addAssignee(userId: number): void {
    const current = this.form.get('assignee_ids')!.value as number[];
    if (!current.includes(userId)) {
      this.form.patchValue({ assignee_ids: [...current, userId] });
    }
    this.searchQuery.set('');
  }

  onAssigneeToggle(userId: number, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const current = this.form.get('assignee_ids')!.value as number[];
    const updated = checked
      ? [...current, userId]
      : current.filter(id => id !== userId);
    this.form.patchValue({ assignee_ids: updated });
  }

  removeAssignee(userId: number): void {
    const current = this.form.get('assignee_ids')!.value as number[];
    this.form.patchValue({ assignee_ids: current.filter(id => id !== userId) });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    const val = this.form.getRawValue();

    const payload = {
      title: val.title!,
      description: val.description ?? undefined,
      status: val.status as any,
      priority: val.priority as any,
      due_date: val.due_date || undefined,
      project_id: this.projectId(),
      assignee_ids: val.assignee_ids as number[],
    };

    const existing = this.existingTask();
    if (existing) {
      this.taskService.updateTask(existing.id, payload).subscribe({
        next: task => {
          this.taskStore.updateTask(task);
          this.taskUpdated.emit(task);
          this.submitting.set(false);
          this.toast.success('Tâche modifiée avec succès');
        },
        error: err => {
          const errors = err.error?.errors;
          const msg = errors
            ? Object.values(errors).flat().join(', ')
            : err.error?.message ?? 'Échec de la modification';
          this.error.set(msg);
          this.toast.error(msg);
          this.submitting.set(false);
        },
      });
    } else {
      this.taskService.createTask(payload).subscribe({
        next: task => {
          this.taskStore.addTask(task);
          this.taskCreated.emit(task);
          this.form.reset({ status: 'pending', priority: 'medium', assignee_ids: [] });
          this.submitting.set(false);
          this.toast.success('Tâche créée avec succès');
        },
        error: err => {
          const errors = err.error?.errors;
          const msg = errors
            ? Object.values(errors).flat().join(', ')
            : err.error?.message ?? 'Échec de la création';
          this.error.set(msg);
          this.toast.error(msg);
          this.submitting.set(false);
        },
      });
    }
  }
}

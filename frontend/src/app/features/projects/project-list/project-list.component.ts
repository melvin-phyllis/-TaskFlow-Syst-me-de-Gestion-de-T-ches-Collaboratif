import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Project } from '../../../core/models/project.model';
import { ProjectService } from '../../../core/services/project.service';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { LayoutComponent } from '../../../shared/components/layout/layout.component';
import { ProjectStore } from '../../../store/project.store';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, LayoutComponent, ConfirmModalComponent],
  templateUrl: './project-list.component.html',
})
export class ProjectListComponent implements OnInit {
  private projectService = inject(ProjectService);
  private toast = inject(ToastService);
  projectStore = inject(ProjectStore);

  showForm = signal(false);
  submitting = signal(false);
  errorMsg = signal('');
  viewMode = signal<'grid' | 'list'>('grid');
  projectToDelete = signal<Project | null>(null);
  projectMenuOpen = signal<number | null>(null);
  projectToEdit = signal<Project | null>(null);
  editSubmitting = signal(false);

  private fb = inject(FormBuilder);
  colorOptions = [
    { value: '#3b82f6', label: 'Blue', bg: 'bg-blue-500', ring: 'ring-blue-500' },
    { value: '#10b981', label: 'Emerald', bg: 'bg-emerald-500', ring: 'ring-emerald-500' },
    { value: '#f59e0b', label: 'Amber', bg: 'bg-amber-500', ring: 'ring-amber-500' },
    { value: '#f43f5e', label: 'Rose', bg: 'bg-rose-500', ring: 'ring-rose-500' },
    { value: '#FF78AC', label: 'Rose', bg: 'bg-brand-rose', ring: 'ring-[#FF78AC]' },
    { value: '#A8D5E3', label: 'Sarcelle', bg: 'bg-brand-teal', ring: 'ring-[#A8D5E3]' },
  ];

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(255)]],
    description: [''],
    color: ['#3b82f6'],
  });

  editForm = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(255)]],
    description: [''],
    color: ['#3b82f6'],
  });

  ngOnInit(): void {
    this.loadProjects();
  }

  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  isCustomColor(): boolean {
    const current = this.form.get('color')?.value;
    return !!current && !this.colorOptions.some(c => c.value === current);
  }

  isEditCustomColor(): boolean {
    const current = this.editForm.get('color')?.value;
    return !!current && !this.colorOptions.some(c => c.value === current);
  }

  loadProjects(): void {
    this.projectStore.setLoading(true);
    this.projectService.getProjects().subscribe({
      next: projects => {
        this.projectStore.setProjects(projects);
        this.projectStore.setLoading(false);
      },
      error: () => this.projectStore.setLoading(false),
    });
  }

  toggleMenu(projectId: number, event: Event): void {
    event.stopPropagation();
    this.projectMenuOpen.set(this.projectMenuOpen() === projectId ? null : projectId);
  }

  closeMenus(): void {
    this.projectMenuOpen.set(null);
  }

  openEditModal(project: Project, event: Event): void {
    event.stopPropagation();
    this.projectMenuOpen.set(null);
    this.editForm.patchValue({
      name: project.name,
      description: project.description || '',
      color: project.color || '#3b82f6',
    });
    this.projectToEdit.set(project);
  }

  openDeleteFromMenu(project: Project, event: Event): void {
    event.stopPropagation();
    this.projectMenuOpen.set(null);
    this.projectToDelete.set(project);
  }

  deleteFromEdit(): void {
    const project = this.projectToEdit();
    if (!project) return;
    this.projectToEdit.set(null);
    this.projectToDelete.set(project);
  }

  updateProject(): void {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }
    const project = this.projectToEdit();
    if (!project) return;

    this.editSubmitting.set(true);
    const { name, description, color } = this.editForm.getRawValue();

    this.projectService
      .updateProject(project.id, { name: name!, description: description ?? '', color: color! })
      .subscribe({
        next: updated => {
          this.projectStore.updateProject(updated);
          this.projectToEdit.set(null);
          this.editSubmitting.set(false);
          this.toast.success('Projet modifié avec succès');
        },
        error: err => {
          this.errorMsg.set(err.error?.message ?? 'Échec de la modification');
          this.editSubmitting.set(false);
          this.toast.error(err.error?.message ?? 'Échec de la modification');
        },
      });
  }

  createProject(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    const { name, description, color } = this.form.getRawValue();

    this.projectService
      .createProject({ name: name!, description: description ?? '', color: color! })
      .subscribe({
        next: project => {
          this.projectStore.addProject(project);
          this.showForm.set(false);
          this.form.reset({ color: '#3b82f6' });
          this.submitting.set(false);
          this.toast.success('Projet créé avec succès');
        },
        error: err => {
          this.errorMsg.set(err.error?.message ?? 'Échec de la création');
          this.submitting.set(false);
          this.toast.error(err.error?.message ?? 'Échec de la création');
        },
      });
  }

  deleteProject(project: Project): void {
    this.projectService.deleteProject(project.id).subscribe({
      next: () => {
        this.projectStore.removeProject(project.id);
        this.toast.success('Projet supprimé');
      },
      error: () => {
        this.toast.error('Échec de la suppression du projet');
      },
    });
  }
}

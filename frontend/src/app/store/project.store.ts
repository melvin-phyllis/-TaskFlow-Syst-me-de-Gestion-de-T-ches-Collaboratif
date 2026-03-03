import { Injectable, signal } from '@angular/core';
import { Project } from '../core/models/project.model';

@Injectable({ providedIn: 'root' })
export class ProjectStore {
  private _projects = signal<Project[]>([]);
  private _loading = signal(false);
  private _selectedProject = signal<Project | null>(null);

  readonly projects = this._projects.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly selectedProject = this._selectedProject.asReadonly();

  setProjects(projects: Project[]): void { this._projects.set(projects); }
  setLoading(val: boolean): void { this._loading.set(val); }
  setSelectedProject(project: Project | null): void { this._selectedProject.set(project); }

  addProject(project: Project): void {
    this._projects.update(p => [project, ...p]);
  }

  updateProject(updated: Project): void {
    this._projects.update(projects =>
      projects.map(p => p.id === updated.id ? updated : p)
    );
  }

  removeProject(id: number): void {
    this._projects.update(projects => projects.filter(p => p.id !== id));
  }
}

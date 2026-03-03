import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Project } from '../models/project.model';

export interface ProjectPayload {
  name: string;
  description?: string;
  color?: string;
}

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/projects`;

  getProjects(): Observable<Project[]> {
    return this.http
      .get<{ data: Project[]; meta: any }>(this.api)
      .pipe(map(res => res.data));
  }

  getProject(id: number): Observable<Project> {
    return this.http
      .get<{ data: Project }>(`${this.api}/${id}`)
      .pipe(map(res => res.data));
  }

  createProject(payload: ProjectPayload): Observable<Project> {
    return this.http
      .post<{ data: Project; message: string }>(this.api, payload)
      .pipe(map(res => res.data));
  }

  updateProject(id: number, payload: Partial<ProjectPayload>): Observable<Project> {
    return this.http
      .put<{ data: Project; message: string }>(`${this.api}/${id}`, payload)
      .pipe(map(res => res.data));
  }

  deleteProject(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}

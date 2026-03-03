import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Task, TaskStatus, TaskPriority, PaginatedResponse } from '../models/task.model';

export interface TaskPayload {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string;
  project_id: number;
  position?: number;
  assignee_ids?: number[];
}

export interface TaskFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  project_id?: number;
  page?: number;
}

@Injectable({ providedIn: 'root' })
export class TaskService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/tasks`;

  getTasks(filters?: TaskFilters): Observable<Task[]> {
    let params = new HttpParams();
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.priority) params = params.set('priority', filters.priority);
    if (filters?.project_id) params = params.set('project_id', filters.project_id.toString());
    if (filters?.page) params = params.set('page', filters.page.toString());

    return this.http
      .get<PaginatedResponse<Task>>(this.api, { params })
      .pipe(map(res => res.data));
  }

  getTask(id: number): Observable<Task> {
    return this.http
      .get<{ data: Task }>(`${this.api}/${id}`)
      .pipe(map(res => res.data));
  }

  createTask(payload: TaskPayload): Observable<Task> {
    return this.http
      .post<{ data: Task; message: string }>(this.api, payload)
      .pipe(map(res => res.data));
  }

  updateTask(id: number, payload: Partial<TaskPayload>): Observable<Task> {
    return this.http
      .put<{ data: Task; message: string }>(`${this.api}/${id}`, payload)
      .pipe(map(res => res.data));
  }

  updateStatus(id: number, status: TaskStatus): Observable<Task> {
    return this.http
      .patch<{ data: Task; message: string }>(`${this.api}/${id}/status`, { status })
      .pipe(map(res => res.data));
  }

  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }

  assignUsers(taskId: number, userIds: number[]): Observable<Task> {
    return this.http
      .post<{ data: Task; message: string }>(`${this.api}/${taskId}/assign`, { user_ids: userIds })
      .pipe(map(res => res.data));
  }
}

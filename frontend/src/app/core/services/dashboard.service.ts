import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Task } from '../models/task.model';

export interface RecentProject {
  id: number;
  name: string;
  description: string | null;
  color: string;
  status: string;
  total_tasks: number;
  completed_tasks: number;
  progress: number;
  owner: { id: number; name: string };
  members: { id: number; name: string }[];
}

export interface DashboardStats {
  total: number;
  by_status: Record<string, number>;
  by_priority: Record<string, number>;
  overdue: number;
  tasks_this_week: number;
  tasks_last_week: number;
  weekly_change_percent: number;
  last_completed_at: string | null;
  recent_tasks: Task[];
  recent_projects: RecentProject[];
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/dashboard`;

  getStats(): Observable<DashboardStats> {
    return this.http
      .get<{ data: DashboardStats }>(this.api)
      .pipe(map(res => res.data));
  }
}

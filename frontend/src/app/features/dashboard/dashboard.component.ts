import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Task } from '../../core/models/task.model';
import { DashboardService, DashboardStats, RecentProject } from '../../core/services/dashboard.service';
import { LayoutComponent } from '../../shared/components/layout/layout.component';
import { AuthStore } from '../../store/auth.store';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, LayoutComponent],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  authStore = inject(AuthStore);

  stats = signal<DashboardStats | null>(null);
  recentTasks = signal<Task[]>([]);
  recentProjects = signal<RecentProject[]>([]);
  loading = signal(true);
  error = signal('');

  // Date variables for display
  today = new Date();
  formattedDate = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(this.today);

  ngOnInit(): void {
    this.dashboardService.getStats().subscribe({
      next: data => {
        this.stats.set(data);
        this.recentTasks.set(data.recent_tasks ?? []);
        this.recentProjects.set(data.recent_projects ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Erreur lors du chargement');
        this.loading.set(false);
      },
    });
  }

  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  getStatusColor(status: string): string {
    const map: Record<string, string> = {
      pending: 'text-gray-600 bg-gray-100',
      in_progress: 'text-blue-600 bg-blue-50',
      review: 'text-purple-600 bg-purple-50',
      completed: 'text-emerald-600 bg-emerald-50',
      cancelled: 'text-red-600 bg-red-50',
    };
    return map[status] ?? 'text-gray-600 bg-gray-100';
  }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      pending: 'En attente',
      in_progress: 'En cours',
      review: 'En révision',
      completed: 'Terminé',
      cancelled: 'Annulé',
    };
    return map[status] ?? status;
  }

  getPriorityColor(priority: string): string {
    const map: Record<string, string> = {
      low: 'text-gray-600 bg-gray-100',
      medium: 'text-amber-600 bg-amber-50',
      high: 'text-orange-600 bg-orange-50',
      critical: 'text-brand-rose bg-brand-rose/10',
    };
    return map[priority] ?? 'text-gray-600 bg-gray-100';
  }

  getPriorityLabel(priority: string): string {
    const map: Record<string, string> = {
      low: 'Basse',
      medium: 'Moyenne',
      high: 'Haute',
      critical: 'Urgent',
    };
    return map[priority] ?? priority;
  }

  getWeeklyChangeText(): string {
    const stats = this.stats();
    if (!stats) return '';
    const percent = stats.weekly_change_percent;
    if (percent > 0) return `+${percent}% cette semaine`;
    if (percent < 0) return `${percent}% cette semaine`;
    return 'Stable cette semaine';
  }

  isWeeklyChangePositive(): boolean {
    return (this.stats()?.weekly_change_percent ?? 0) >= 0;
  }

  getLastCompletedText(): string {
    const stats = this.stats();
    if (!stats?.last_completed_at) return 'Aucune tâche terminée';

    const lastDate = new Date(stats.last_completed_at);
    const now = new Date();
    const diffMs = now.getTime() - lastDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Mise à jour: à l\'instant';
    if (diffMins < 60) return `Mise à jour: il y a ${diffMins}min`;
    if (diffHours < 24) return `Mise à jour: il y a ${diffHours}h`;
    if (diffDays === 1) return 'Mise à jour: hier';
    return `Mise à jour: il y a ${diffDays}j`;
  }

  getOverdueAlertText(): string {
    const overdue = this.stats()?.overdue ?? 0;
    if (overdue === 0) return 'Tout est à jour';
    if (overdue === 1) return '1 tâche à traiter';
    return `${overdue} tâches à traiter`;
  }
}

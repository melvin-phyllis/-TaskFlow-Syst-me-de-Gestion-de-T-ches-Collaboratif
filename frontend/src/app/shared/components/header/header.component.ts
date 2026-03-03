import { CommonModule } from '@angular/common';
import { Component, computed, ElementRef, HostListener, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { SidebarService } from '../../../core/services/sidebar.service';
import { ThemeService } from '../../../core/services/theme.service';
import { AuthStore } from '../../../store/auth.store';

@Component({
    selector: 'app-header',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './header.component.html',
})
export class HeaderComponent {
    private elementRef = inject(ElementRef);
    authStore = inject(AuthStore);
    authService = inject(AuthService);
    sidebarService = inject(SidebarService);
    themeService = inject(ThemeService);

    // Dropdown states
    notificationsOpen = signal(false);
    userMenuOpen = signal(false);
    searchFocused = signal(false);
    showLogoutModal = signal(false);

    // Sample notifications (would come from service in real app)
    notifications = signal([
        { id: 1, title: 'Nouvelle tâche assignée', message: 'Vous avez été assigné à "Créer le dashboard"', time: 'Il y a 5 min', unread: true },
        { id: 2, title: 'Projet terminé', message: 'Le projet "Site web" est maintenant terminé', time: 'Il y a 1h', unread: true },
        { id: 3, title: 'Commentaire ajouté', message: 'Jean a commenté sur votre tâche', time: 'Il y a 2h', unread: false },
    ]);

    unreadCount = computed(() => this.notifications().filter(n => n.unread).length);

    toggleNotifications(): void {
        this.notificationsOpen.update(v => !v);
        this.userMenuOpen.set(false);
    }

    toggleUserMenu(): void {
        this.userMenuOpen.update(v => !v);
        this.notificationsOpen.set(false);
    }

    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent): void {
        if (!this.elementRef.nativeElement.contains(event.target)) {
            this.notificationsOpen.set(false);
            this.userMenuOpen.set(false);
        }
    }

    logout(): void {
        this.userMenuOpen.set(false);
        this.showLogoutModal.set(true);
    }

    confirmLogout(): void {
        this.showLogoutModal.set(false);
        this.authService.logout().subscribe();
    }
}

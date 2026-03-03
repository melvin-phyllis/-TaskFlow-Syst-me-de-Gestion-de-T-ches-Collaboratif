import { computed, Injectable, signal } from '@angular/core';

@Injectable({
    providedIn: 'root',
})
export class SidebarService {
    // Desktop sidebar state: expanded (full) or collapsed (icons only)
    private _isExpanded = signal<boolean>(true);

    // Mobile sidebar open/close
    private _isMobileOpen = signal<boolean>(false);

    // Hover state for collapsed sidebar
    private _isHovered = signal<boolean>(false);

    // Active submenu (if any)
    private _activeSubMenu = signal<string | null>(null);

    // Public readonly signals
    readonly isExpanded = this._isExpanded.asReadonly();
    readonly isMobileOpen = this._isMobileOpen.asReadonly();
    readonly isHovered = this._isHovered.asReadonly();
    readonly activeSubMenu = this._activeSubMenu.asReadonly();

    // Computed: show full sidebar if expanded OR hovered (when collapsed)
    readonly isFullWidth = computed(() => this._isExpanded() || this._isHovered());

    // Toggle desktop sidebar expand/collapse
    toggleSidebar(): void {
        this._isExpanded.update(v => !v);
    }

    // Expand desktop sidebar
    expandSidebar(): void {
        this._isExpanded.set(true);
    }

    // Collapse desktop sidebar
    collapseSidebar(): void {
        this._isExpanded.set(false);
    }

    // Mobile menu open
    openMobileMenu(): void {
        this._isMobileOpen.set(true);
    }

    // Mobile menu close
    closeMobileMenu(): void {
        this._isMobileOpen.set(false);
    }

    // Toggle mobile menu
    toggleMobileMenu(): void {
        this._isMobileOpen.update(v => !v);
    }

    // Hover events for collapsed sidebar
    setHovered(hovered: boolean): void {
        this._isHovered.set(hovered);
    }

    // Submenu management
    toggleSubMenu(menuId: string): void {
        this._activeSubMenu.update(current => (current === menuId ? null : menuId));
    }

    isSubMenuOpen(menuId: string): boolean {
        return this._activeSubMenu() === menuId;
    }
}

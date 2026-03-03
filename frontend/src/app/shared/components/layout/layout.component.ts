import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { SidebarService } from '../../../core/services/sidebar.service';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
    selector: 'app-layout',
    standalone: true,
    imports: [CommonModule, SidebarComponent, HeaderComponent],
    template: `
    <div class="flex h-screen bg-brand-cream dark:bg-brand-darker overflow-hidden transition-colors duration-300">
      <!-- Sidebar -->
      <app-sidebar />

      <!-- Main Content Area -->
      <div class="flex-1 flex flex-col min-w-0 transition-all duration-300"
        [style.margin-left.px]="mainMarginLeft()">

        <!-- Header -->
        <app-header />

        <!-- Page Content -->
        <main class="flex-1 overflow-y-auto">
          <ng-content></ng-content>
        </main>
      </div>
    </div>
  `,
})
export class LayoutComponent {
    private sidebarService = inject(SidebarService);

    // On mobile, no margin needed since sidebar is overlay
    // On desktop, margin depends on sidebar width
    mainMarginLeft = computed(() => {
        // On smaller screens (handled via CSS media query), we use 0
        // This computed is for desktop behavior
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
            return 0;
        }
        return 0; // Sidebar is relative positioned, so no margin needed
    });
}

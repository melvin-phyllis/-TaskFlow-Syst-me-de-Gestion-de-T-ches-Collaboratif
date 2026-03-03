import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SidebarService } from '../../../core/services/sidebar.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styles: [`
    .nav-link {
      @apply flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-all text-sm font-medium;
    }
    .nav-link.active-link {
      @apply bg-brand-rose/20 text-white;
    }
    .nav-link.active-link .nav-icon {
      @apply text-brand-rose;
    }
    .nav-icon {
      @apply w-9 h-9 flex items-center justify-center shrink-0 text-gray-400;
    }
    .nav-link:hover .nav-icon {
      @apply text-white;
    }
    .nav-text {
      @apply whitespace-nowrap;
    }
    .custom-scrollbar::-webkit-scrollbar {
      width: 4px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: transparent;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: rgba(255,255,255,0.1);
      border-radius: 4px;
    }
  `],
})
export class SidebarComponent {
  sidebarService = inject(SidebarService);

  // Dynamic sidebar classes based on state
  sidebarClasses = computed(() => {
    const base = 'fixed lg:relative z-40 h-screen bg-brand-dark flex flex-col shrink-0 transition-all duration-300 ease-in-out';
    const width = this.sidebarService.isFullWidth() ? 'w-[270px]' : 'w-[90px]';
    const mobileTransform = this.sidebarService.isMobileOpen() ? 'translate-x-0' : '-translate-x-full lg:translate-x-0';
    return `${base} ${width} ${mobileTransform}`;
  });

  onMouseEnter(): void {
    if (!this.sidebarService.isExpanded()) {
      this.sidebarService.setHovered(true);
    }
  }

  onMouseLeave(): void {
    this.sidebarService.setHovered(false);
  }
}


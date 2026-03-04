import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/services/theme.service';
import { ToastComponent } from './shared/components/toast/toast.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, ToastComponent],
  template: `
    <router-outlet />
    <app-toast />

    <!-- Theme Transition Overlay -->
    @if (themeService.isAnimating()) {
    <div class="theme-transition-overlay"
      [style.left]="themeService.animationOrigin().x + 'px'"
      [style.top]="themeService.animationOrigin().y + 'px'"
      [class.expanding]="themeService.isAnimating()"
      [class.to-dark]="themeService.isDarkMode()"
      [class.to-light]="!themeService.isDarkMode()">
    </div>
    }
  `,
  styles: [`
    .theme-transition-overlay {
      position: fixed;
      pointer-events: none;
      z-index: 9999;
      border-radius: 50%;
      /* Centered on click position, starts at 0 size */
      width: 0;
      height: 0;
      transform: translate(-50%, -50%);
    }

    .theme-transition-overlay.expanding {
      animation: expand-circle 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards;
    }

    .theme-transition-overlay.to-dark {
      background: radial-gradient(circle, #1E1E2D 0%, #1E1E2D 100%);
    }

    .theme-transition-overlay.to-light {
      background: radial-gradient(circle, #F9F7F3 0%, #F9F7F3 100%);
    }

    @keyframes expand-circle {
      0% {
        width: 0;
        height: 0;
        opacity: 1;
      }
      100% {
        /* Expand to cover full viewport diagonal */
        width: 300vmax;
        height: 300vmax;
        opacity: 0;
      }
    }
  `],
})
export class App {
  themeService = inject(ThemeService);
}

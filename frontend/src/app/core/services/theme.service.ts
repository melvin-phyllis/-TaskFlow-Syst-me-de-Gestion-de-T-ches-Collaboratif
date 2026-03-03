import { effect, Injectable, signal } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class ThemeService {
    private readonly THEME_KEY = 'taskflow-theme';

    isDarkMode = signal(this.getInitialTheme());

    // For the expanding circle animation
    isAnimating = signal(false);
    animationOrigin = signal({ x: 0, y: 0 });

    constructor() {
        // Sync theme changes to DOM and localStorage
        effect(() => {
            const isDark = this.isDarkMode();
            document.documentElement.classList.toggle('dark', isDark);
            localStorage.setItem(this.THEME_KEY, isDark ? 'dark' : 'light');
        });
    }

    private getInitialTheme(): boolean {
        const stored = localStorage.getItem(this.THEME_KEY);
        if (stored) {
            return stored === 'dark';
        }
        // Check system preference
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    toggleTheme(event?: MouseEvent): void {
        if (event) {
            // Get click position for animation origin
            this.animationOrigin.set({ x: event.clientX, y: event.clientY });
            this.isAnimating.set(true);

            // Delay theme change to sync with animation
            setTimeout(() => {
                this.isDarkMode.update(v => !v);
            }, 50);

            // End animation after it completes
            setTimeout(() => {
                this.isAnimating.set(false);
            }, 800);
        } else {
            this.isDarkMode.update(v => !v);
        }
    }

    setDarkMode(isDark: boolean): void {
        this.isDarkMode.set(isDark);
    }
}

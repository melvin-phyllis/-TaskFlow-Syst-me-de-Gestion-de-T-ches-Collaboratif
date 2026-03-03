import { Component, input, output } from '@angular/core';

@Component({
    selector: 'app-confirm-modal',
    standalone: true,
    template: `
    <div class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      (click)="cancelled.emit()">
      <div
        class="w-full max-w-sm bg-[#1E1E2D] border border-gray-700/60 rounded-2xl shadow-2xl shadow-black/40 p-6 text-center"
        (click)="$event.stopPropagation()">

        <!-- Icon -->
        <div class="w-14 h-14 mx-auto mb-4 rounded-full flex items-center justify-center"
          [class]="iconBg()">
          <svg class="w-7 h-7" [class]="iconColor()" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              [attr.d]="iconPath()" />
          </svg>
        </div>

        <h3 class="text-lg font-bold text-white mb-2">{{ title() }}</h3>
        <p class="text-sm text-gray-400 mb-6">{{ message() }}</p>

        <div class="flex items-center gap-3">
          <button (click)="cancelled.emit()"
            class="flex-1 px-4 py-2.5 rounded-xl bg-[#2A2A3C] text-gray-300 text-sm font-semibold hover:bg-[#333347] transition">
            Annuler
          </button>
          <button (click)="confirmed.emit()"
            [class]="'flex-1 px-4 py-2.5 rounded-xl text-white text-sm font-semibold transition shadow-sm ' + confirmBtnClass()">
            {{ confirmText() }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ConfirmModalComponent {
    title = input('Confirmer');
    message = input('Êtes-vous sûr ?');
    confirmText = input('Confirmer');
    confirmBtnClass = input('bg-red-600 hover:bg-red-500 shadow-red-500/20');
    iconBg = input('bg-red-500/10');
    iconColor = input('text-red-400');
    iconPath = input('M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16');

    confirmed = output<void>();
    cancelled = output<void>();
}

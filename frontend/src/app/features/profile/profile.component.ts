import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { LayoutComponent } from '../../shared/components/layout/layout.component';
import { AuthStore } from '../../store/auth.store';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, LayoutComponent],
    template: `
    <app-layout>
      <div class="p-4 lg:p-8 max-w-4xl mx-auto">

        <!-- Page Header -->
        <div class="mb-8">
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Mon profil</h1>
          <p class="text-gray-500 dark:text-gray-400 mt-1">Gérez vos informations personnelles et préférences</p>
        </div>

        <!-- Success/Error Messages -->
        @if (successMessage()) {
        <div class="mb-6 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center gap-3">
          <svg class="w-5 h-5 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
          <span class="text-sm font-medium text-emerald-700 dark:text-emerald-300">{{ successMessage() }}</span>
        </div>
        }

        @if (errorMessage()) {
        <div class="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-3">
          <svg class="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
          <span class="text-sm font-medium text-red-700 dark:text-red-300">{{ errorMessage() }}</span>
        </div>
        }

        <div class="grid gap-6">

          <!-- Profile Card -->
          <div class="bg-white dark:bg-brand-dark rounded-2xl border border-gray-200/80 dark:border-gray-700/50 shadow-sm dark:shadow-none overflow-hidden">
            <div class="p-6 border-b border-gray-100 dark:border-gray-700">
              <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Informations personnelles</h2>
              <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Mettez à jour vos informations de compte</p>
            </div>

            <div class="p-6">
              <!-- Avatar Section -->
              <div class="flex items-center gap-6 mb-8 pb-8 border-b border-gray-100 dark:border-gray-700">
                <div class="w-20 h-20 rounded-2xl bg-brand-rose/10 flex items-center justify-center">
                  <span class="text-brand-rose text-3xl font-bold">
                    {{ authStore.userName().charAt(0).toUpperCase() }}
                  </span>
                </div>
                <div>
                  <h3 class="font-semibold text-gray-900 dark:text-white">{{ authStore.userName() }}</h3>
                  <p class="text-sm text-gray-500 dark:text-gray-400">{{ authStore.userEmail() }}</p>
                </div>
              </div>

              <!-- Form -->
              <form [formGroup]="profileForm" (ngSubmit)="onSubmit()" class="space-y-5">

                <div class="grid sm:grid-cols-2 gap-5">
                  <!-- Name -->
                  <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Nom complet</label>
                    <input type="text" formControlName="name"
                      class="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-600 dark:bg-brand-darker dark:text-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-rose/20 focus:border-brand-rose transition" />
                  </div>

                  <!-- Email -->
                  <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Adresse e-mail</label>
                    <input type="email" formControlName="email"
                      class="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl text-sm bg-gray-50 dark:bg-brand-darkest dark:text-gray-400 cursor-not-allowed" readonly />
                    <p class="text-xs text-gray-400 mt-1">L'e-mail ne peut pas être modifié</p>
                  </div>
                </div>

                <!-- Save Button -->
                <div class="flex justify-end pt-4">
                  <button type="submit" [disabled]="!profileForm.dirty || saving()"
                    class="px-6 py-2.5 bg-brand-rose text-white text-sm font-semibold rounded-xl hover:bg-brand-rose/90 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm">
                    @if (saving()) {
                      <span class="flex items-center gap-2">
                        <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Enregistrement...
                      </span>
                    } @else {
                      Enregistrer les modifications
                    }
                  </button>
                </div>
              </form>
            </div>
          </div>

          <!-- Security Card -->
          <div class="bg-white dark:bg-brand-dark rounded-2xl border border-gray-200/80 dark:border-gray-700/50 shadow-sm dark:shadow-none overflow-hidden">
            <div class="p-6 border-b border-gray-100 dark:border-gray-700">
              <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Sécurité</h2>
              <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Gérez votre mot de passe et la sécurité du compte</p>
            </div>

            <div class="p-6">
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="font-medium text-gray-900 dark:text-white">Mot de passe</h3>
                  <p class="text-sm text-gray-500 dark:text-gray-400">Modifiez votre mot de passe de connexion</p>
                </div>
                <button (click)="showPasswordModal.set(true)"
                  class="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition">
                  Modifier
                </button>
              </div>
            </div>
          </div>

          <!-- Danger Zone -->
          <div class="bg-white dark:bg-brand-dark rounded-2xl border border-red-200 dark:border-red-500/30 shadow-sm dark:shadow-none overflow-hidden">
            <div class="p-6 border-b border-red-100 dark:border-red-500/30 bg-red-50/50 dark:bg-red-500/10">
              <h2 class="text-lg font-semibold text-red-600 dark:text-red-400">Zone de danger</h2>
              <p class="text-sm text-red-500/80 dark:text-red-400/60 mt-0.5">Actions irréversibles</p>
            </div>

            <div class="p-6">
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="font-medium text-gray-900 dark:text-white">Supprimer mon compte</h3>
                  <p class="text-sm text-gray-500 dark:text-gray-400">Cette action est définitive et ne peut pas être annulée</p>
                </div>
                <button (click)="showDeleteModal.set(true)"
                  class="px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-500/30 rounded-xl hover:bg-red-50 dark:hover:bg-red-500/10 transition">
                  Supprimer
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- Password Change Modal -->
      @if (showPasswordModal()) {
      <div class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        (click)="showPasswordModal.set(false)">
        <div class="w-full max-w-md bg-white dark:bg-brand-dark rounded-2xl shadow-2xl p-6 animate-scale-in"
          (click)="$event.stopPropagation()">

          <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-4">Modifier le mot de passe</h3>

          @if (passwordError()) {
          <div class="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <span class="text-sm text-red-600 dark:text-red-400">{{ passwordError() }}</span>
          </div>
          }

          <form [formGroup]="passwordForm" (ngSubmit)="onPasswordChange()" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Mot de passe actuel</label>
              <input type="password" formControlName="currentPassword"
                class="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-600 dark:bg-brand-darker dark:text-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-rose/20 focus:border-brand-rose" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Nouveau mot de passe</label>
              <input type="password" formControlName="newPassword"
                class="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-600 dark:bg-brand-darker dark:text-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-rose/20 focus:border-brand-rose" />
              <p class="text-xs text-gray-400 mt-1">Minimum 8 caractères</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Confirmer le mot de passe</label>
              <input type="password" formControlName="confirmPassword"
                class="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-600 dark:bg-brand-darker dark:text-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-rose/20 focus:border-brand-rose" />
            </div>

            <div class="flex items-center gap-3 pt-2">
              <button type="button" (click)="showPasswordModal.set(false); passwordError.set('')"
                class="flex-1 px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition">
                Annuler
              </button>
              <button type="submit" [disabled]="savingPassword()"
                class="flex-1 px-4 py-2.5 rounded-xl bg-brand-rose text-white text-sm font-semibold hover:bg-brand-rose/90 disabled:opacity-50 transition shadow-sm">
                @if (savingPassword()) {
                  Modification...
                } @else {
                  Modifier
                }
              </button>
            </div>
          </form>
        </div>
      </div>
      }

      <!-- Delete Account Modal -->
      @if (showDeleteModal()) {
      <div class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        (click)="showDeleteModal.set(false)">
        <div class="w-full max-w-md bg-white dark:bg-brand-dark rounded-2xl shadow-2xl p-6 animate-scale-in"
          (click)="$event.stopPropagation()">

          <div class="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4">
            <svg class="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>

          <h3 class="text-lg font-bold text-gray-900 dark:text-white text-center mb-2">Supprimer votre compte ?</h3>
          <p class="text-sm text-gray-500 dark:text-gray-400 text-center mb-6">
            Cette action supprimera définitivement votre compte, vos projets et vos tâches. Cette action est irréversible.
          </p>

          @if (deleteError()) {
          <div class="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <span class="text-sm text-red-600 dark:text-red-400">{{ deleteError() }}</span>
          </div>
          }

          <form [formGroup]="deleteForm" (ngSubmit)="onDeleteAccount()" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Confirmez votre mot de passe</label>
              <input type="password" formControlName="password"
                class="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-600 dark:bg-brand-darker dark:text-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-400" />
            </div>

            <div class="flex items-center gap-3">
              <button type="button" (click)="showDeleteModal.set(false); deleteError.set('')"
                class="flex-1 px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition">
                Annuler
              </button>
              <button type="submit" [disabled]="deleting()"
                class="flex-1 px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-50 transition">
                @if (deleting()) {
                  Suppression...
                } @else {
                  Supprimer définitivement
                }
              </button>
            </div>
          </form>
        </div>
      </div>
      }

    </app-layout>
    `,
})
export class ProfileComponent {
    authStore = inject(AuthStore);
    private fb = inject(FormBuilder);
    private authService = inject(AuthService);

    saving = signal(false);
    savingPassword = signal(false);
    deleting = signal(false);
    showPasswordModal = signal(false);
    showDeleteModal = signal(false);
    successMessage = signal('');
    errorMessage = signal('');
    passwordError = signal('');
    deleteError = signal('');

    profileForm = this.fb.group({
        name: [this.authStore.userName(), [Validators.required, Validators.minLength(2)]],
        email: [{ value: this.authStore.userEmail(), disabled: true }],
    });

    passwordForm = this.fb.group({
        currentPassword: ['', [Validators.required]],
        newPassword: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', [Validators.required]],
    });

    deleteForm = this.fb.group({
        password: ['', [Validators.required]],
    });

    onSubmit(): void {
        if (this.profileForm.valid) {
            this.saving.set(true);
            this.successMessage.set('');
            this.errorMessage.set('');

            const name = this.profileForm.get('name')?.value as string;

            this.authService.updateProfile({ name }).subscribe({
                next: () => {
                    this.saving.set(false);
                    this.profileForm.markAsPristine();
                    this.successMessage.set('Profil mis à jour avec succès');
                    setTimeout(() => this.successMessage.set(''), 3000);
                },
                error: (err) => {
                    this.saving.set(false);
                    this.errorMessage.set(err.error?.message || 'Erreur lors de la mise à jour');
                    setTimeout(() => this.errorMessage.set(''), 5000);
                }
            });
        }
    }

    onPasswordChange(): void {
        if (this.passwordForm.valid) {
            const { currentPassword, newPassword, confirmPassword } = this.passwordForm.value;

            if (newPassword !== confirmPassword) {
                this.passwordError.set('Les mots de passe ne correspondent pas');
                return;
            }

            this.savingPassword.set(true);
            this.passwordError.set('');

            this.authService.updatePassword({
                current_password: currentPassword!,
                password: newPassword!,
                password_confirmation: confirmPassword!
            }).subscribe({
                next: () => {
                    this.savingPassword.set(false);
                    this.showPasswordModal.set(false);
                    this.passwordForm.reset();
                    this.successMessage.set('Mot de passe modifié avec succès');
                    setTimeout(() => this.successMessage.set(''), 3000);
                },
                error: (err) => {
                    this.savingPassword.set(false);
                    this.passwordError.set(err.error?.message || 'Erreur lors de la modification');
                }
            });
        }
    }

    onDeleteAccount(): void {
        if (this.deleteForm.valid) {
            this.deleting.set(true);
            this.deleteError.set('');

            const password = this.deleteForm.get('password')?.value as string;

            this.authService.deleteAccount(password).subscribe({
                next: () => {
                    // Redirect happens in the service
                },
                error: (err) => {
                    this.deleting.set(false);
                    this.deleteError.set(err.error?.message || 'Mot de passe incorrect');
                }
            });
        }
    }
}

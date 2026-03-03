import { computed, Injectable, signal } from '@angular/core';
import { User } from '../core/models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private _token = signal<string | null>(
    localStorage.getItem('taskflow_token')
  );
  private _user = signal<User | null>(
    JSON.parse(localStorage.getItem('taskflow_user') ?? 'null')
  );

  readonly token = this._token.asReadonly();
  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => !!this._token());
  readonly userName = computed(() => this._user()?.name ?? '');
  readonly userEmail = computed(() => this._user()?.email ?? '');

  setAuth(token: string, user: User): void {
    this._token.set(token);
    this._user.set(user);
    localStorage.setItem('taskflow_token', token);
    localStorage.setItem('taskflow_user', JSON.stringify(user));
  }

  updateUser(user: User): void {
    this._user.set(user);
    localStorage.setItem('taskflow_user', JSON.stringify(user));
  }

  clearAuth(): void {
    this._token.set(null);
    this._user.set(null);
    localStorage.removeItem('taskflow_token');
    localStorage.removeItem('taskflow_user');
  }
}

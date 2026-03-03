import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { AuthStore } from '../../store/auth.store';
import { User } from '../models/user.model';

export interface AuthResponse {
  token: string;
  type: string;
  expires: number;
  user?: User;
  data?: User;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private authStore = inject(AuthStore);
  private api = `${environment.apiUrl}/auth`;

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.api}/login`, { email, password })
      .pipe(
        tap(res => {
          if (res.user) {
            this.authStore.setAuth(res.token, res.user);
          }
        })
      );
  }

  register(
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string
  ): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.api}/register`, {
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      })
      .pipe(
        tap(res => {
          const user = res.user ?? (res.data as User);
          if (user && res.token) {
            this.authStore.setAuth(res.token, user);
          }
        })
      );
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.api}/logout`, {}).pipe(
      tap(() => {
        this.authStore.clearAuth();
        this.router.navigate(['/auth/login']);
      })
    );
  }

  refreshToken(): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.api}/refresh`, {})
      .pipe(
        tap(res => {
          const user = this.authStore.user();
          if (user) {
            this.authStore.setAuth(res.token, user);
          }
        })
      );
  }

  updateProfile(data: { name: string }): Observable<{ data: User; message: string }> {
    return this.http
      .put<{ data: User; message: string }>(`${environment.apiUrl}/users/profile`, data)
      .pipe(
        tap(res => {
          if (res.data) {
            this.authStore.updateUser(res.data);
          }
        })
      );
  }

  updatePassword(data: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(
      `${environment.apiUrl}/users/password`,
      data
    );
  }

  deleteAccount(password: string): Observable<{ message: string }> {
    return this.http
      .delete<{ message: string }>(`${environment.apiUrl}/users/account`, {
        body: { password },
      })
      .pipe(
        tap(() => {
          this.authStore.clearAuth();
          this.router.navigate(['/auth/login']);
        })
      );
  }
}

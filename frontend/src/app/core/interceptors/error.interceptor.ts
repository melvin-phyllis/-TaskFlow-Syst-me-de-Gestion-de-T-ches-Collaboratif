import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, catchError, filter, switchMap, take, throwError } from 'rxjs';
import { AuthStore } from '../../store/auth.store';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

// Module-level state to coordinate concurrent refresh attempts
let isRefreshing = false;
const refreshToken$ = new BehaviorSubject<string | null>(null);

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const authStore = inject(AuthStore);
  const authService = inject(AuthService);
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Only intercept 401s on non-auth endpoints to avoid infinite refresh loops
      if (error.status === 401 && !req.url.includes('/auth/')) {
        if (!isRefreshing) {
          isRefreshing = true;
          refreshToken$.next(null);

          return authService.refreshToken().pipe(
            switchMap(res => {
              isRefreshing = false;
              refreshToken$.next(res.token);
              // Retry original request with new token (auth interceptor won't re-run here)
              return next(req.clone({
                headers: req.headers.set('Authorization', `Bearer ${res.token}`),
              }));
            }),
            catchError(refreshError => {
              isRefreshing = false;
              authStore.clearAuth();
              toast.warning('Session expirée, veuillez vous reconnecter');
              router.navigate(['/auth/login']);
              return throwError(() => refreshError);
            })
          );
        }

        // Another request is already refreshing — wait for the new token then retry
        return refreshToken$.pipe(
          filter(token => token !== null),
          take(1),
          switchMap(token =>
            next(req.clone({
              headers: req.headers.set('Authorization', `Bearer ${token as string}`),
            }))
          )
        );
      }

      // Handle other HTTP errors globally
      if (error.status === 403) {
        toast.error('Accès non autorisé');
      } else if (error.status === 404) {
        toast.error('Ressource introuvable');
      } else if (error.status >= 500) {
        toast.error('Erreur serveur. Veuillez réessayer plus tard.');
      } else if (error.status === 0) {
        toast.error('Connexion au serveur impossible');
      }

      return throwError(() => error);
    })
  );
};

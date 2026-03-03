import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError, BehaviorSubject, filter, take } from 'rxjs';
import { AuthStore } from '../../store/auth.store';
import { AuthService } from '../services/auth.service';

// Module-level state to coordinate concurrent refresh attempts
let isRefreshing = false;
const refreshToken$ = new BehaviorSubject<string | null>(null);

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const authStore = inject(AuthStore);
  const authService = inject(AuthService);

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

      return throwError(() => error);
    })
  );
};

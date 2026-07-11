import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';

/**
 * Global HTTP error interceptor.
 * Handles common error scenarios:
 * - 401 Unauthorized → redirect to login
 * - 0 (Network error) → show connectivity message
 * - Other errors → show generic error notification
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const notificationService = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'An unexpected error occurred.';

      if (error.status === 0) {
        // Network error or backend unreachable
        errorMessage = 'Unable to connect to the server. Please check your connection.';
        notificationService.showError(errorMessage);
      } else if (error.status === 401) {
        // Unauthorized — token expired or invalid
        errorMessage = error.error?.message || 'Session expired. Please log in again.';
        // Don't show notification for login failures — handled by the login component
        if (!req.url.includes('/Auth/login')) {
          notificationService.showError(errorMessage);
          router.navigate(['/login']);
        }
      } else if (error.status === 404) {
        errorMessage = error.error?.message || 'The requested resource was not found.';
      } else if (error.status >= 500) {
        errorMessage = 'Server error. Please try again later.';
        notificationService.showError(errorMessage);
      }

      return throwError(() => error);
    })
  );
};

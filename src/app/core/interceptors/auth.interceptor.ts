import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

/**
 * Functional HTTP interceptor 
 * Ensures withCredentials is true for API requests so HttpOnly cookies are sent.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.url.includes('/api/')) {
    const clonedReq = req.clone({
      withCredentials: true
    });
    return next(clonedReq);
  }

  return next(req);
};

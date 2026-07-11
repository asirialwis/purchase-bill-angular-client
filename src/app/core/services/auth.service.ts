import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { LoginRequest, LoginResponse } from '../models/login.model';
import { environment } from '../../../environments/environment.development';

/**
 * AuthService handles user authentication, token management,
 * and session state. Uses Angular signals for reactive auth state.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private static readonly TOKEN_KEY = 'auth_token';

  /** Reactive signal for authentication status */
  private readonly _isAuthenticated = signal<boolean>(this.hasStoredToken());

  /** Publicly exposed computed signal */
  readonly isAuthenticated = computed(() => this._isAuthenticated());

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router
  ) {}

  /**
   * Authenticate user against the backend API.
   * On success, stores the token in sessionStorage.
   */
  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${environment.apiBaseUrl}/Auth/login`,
      // `http://localhost:5020/api/Auth/login`,
      credentials
    ).pipe(
      tap(response => {
        this.storeToken(response.token);
        this._isAuthenticated.set(true);
      }),
      catchError(error => {
        const message = error.error?.message || 'Login failed. Please check your credentials.';
        return throwError(() => new Error(message));
      })
    );
  }

  /**
   * Log out user — clears token and redirects to login.
   */
  logout(): void {
    sessionStorage.removeItem(AuthService.TOKEN_KEY);
    this._isAuthenticated.set(false);
    this.router.navigate(['/login']);
  }

  /**
   * Retrieve the stored auth token.
   */
  getToken(): string | null {
    return sessionStorage.getItem(AuthService.TOKEN_KEY);
  }

  /**
   * Store token securely in sessionStorage.
   * SessionStorage is chosen over localStorage because:
   * - Token is cleared when browser tab closes
   * - Provides session-scoped security
   */
  private storeToken(token: string): void {
    sessionStorage.setItem(AuthService.TOKEN_KEY, token);
  }

  /**
   * Check if a token exists in storage.
   */
  private hasStoredToken(): boolean {
    return !!sessionStorage.getItem(AuthService.TOKEN_KEY);
  }
}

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
  private static readonly USERNAME_KEY = 'auth_username';

  /** Reactive signal for authentication status */
  private readonly _isAuthenticated = signal<boolean>(this.hasSession());
  
  /** Signal for the currently logged in username */
  private readonly _username = signal<string | null>(this.getStoredUsername());

  /** Publicly exposed computed signals */
  readonly isAuthenticated = computed(() => this._isAuthenticated());
  readonly username = computed(() => this._username());

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router
  ) {}

  /**
   * Authenticate user against the backend API.
   * On success, decodes the JWT to get the user display name and stores it.
   */
  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${environment.apiBaseUrl}/Auth/login`,
      credentials,
      { withCredentials: true } // Required to receive the HttpOnly cookie
    ).pipe(
      tap(response => {
        // Decode JWT payload to get the username
        const payload = this.decodeJwt(response.token);
        const displayName = payload.User_Display_Name || payload.sub || 'User';
        
        this.storeSession(displayName);
        this._isAuthenticated.set(true);
        this._username.set(displayName);
      }),
      catchError(error => {
        const message = error.error?.message || 'Login failed. Please check your credentials.';
        return throwError(() => new Error(message));
      })
    );
  }

  /**
   * Log out user — clears session storage and redirects to login.
   */
  logout(): void {
    sessionStorage.removeItem(AuthService.USERNAME_KEY);
    this._isAuthenticated.set(false);
    this._username.set(null);
    this.router.navigate(['/login']);
  }

  /**
   * Helper to safely decode a JWT token string without external libraries.
   */
  private decodeJwt(token: string): any {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload);
    } catch (e) {
      console.error('Failed to decode JWT:', e);
      return {};
    }
  }

  private storeSession(username: string): void {
    sessionStorage.setItem(AuthService.USERNAME_KEY, username);
  }

  private getStoredUsername(): string | null {
    return sessionStorage.getItem(AuthService.USERNAME_KEY);
  }

  private hasSession(): boolean {
    return !!this.getStoredUsername();
  }
}

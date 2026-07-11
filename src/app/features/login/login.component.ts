import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LocationService } from '../../core/services/location.service';
import { NotificationService } from '../../core/services/notification.service';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { InputFieldComponent } from '../../shared/components/input-field/input-field.component';

/**
 * LoginComponent — Handles user authentication.
 *
 * Features:
 * - Reactive form with email and password validation
 * - Loading state during API call
 * - Error display for invalid credentials
 * - Redirects to /purchase-bill on success
 * - Clears location cache on fresh login
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LoadingSpinnerComponent,
    InputFieldComponent
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly locationService = inject(LocationService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);

  /** Loading state signal */
  readonly isLoading = signal(false);

  /** Error message signal */
  readonly errorMessage = signal<string | null>(null);

  /** Login form with validation */
  readonly loginForm: FormGroup = this.fb.group({
    username: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  /** Error message maps for the reusable input component */
  readonly usernameErrors: Record<string, string> = {
    required: 'Email is required',
    email: 'Please enter a valid email address'
  };

  readonly passwordErrors: Record<string, string> = {
    required: 'Password is required'
  };

  /** Typed accessors for template usage */
  get usernameControl(): FormControl {
    return this.loginForm.get('username') as FormControl;
  }

  get passwordControl(): FormControl {
    return this.loginForm.get('password') as FormControl;
  }

  /** Show/hide password toggle */
  readonly showPassword = signal(false);

  togglePasswordVisibility(): void {
    this.showPassword.update(v => !v);
  }

  /**
   * Handle form submission.
   * Validates form, calls the auth service, handles success/failure.
   */
  onSubmit(): void {
    // Mark all fields as touched to trigger validation display
    if (this.loginForm.invalid) {
      Object.values(this.loginForm.controls).forEach(control => {
        control.markAsTouched();
      });
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const { username, password } = this.loginForm.value;

    this.authService.login({ username, password }).subscribe({
      next: () => {
        this.isLoading.set(false);
        // Clear location cache so fresh data is fetched after login
        this.locationService.clearCache();
        this.notificationService.showSuccess('Login successful! Welcome.');
        this.router.navigate(['/purchase-bill']);
      },
      error: (error: Error) => {
        this.isLoading.set(false);
        this.errorMessage.set(error.message);
        this.notificationService.showError(error.message);
      }
    });
  }
}

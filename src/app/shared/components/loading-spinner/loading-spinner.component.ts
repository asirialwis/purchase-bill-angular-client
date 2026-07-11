import { Component, input } from '@angular/core';

/**
 * LoadingSpinnerComponent — A reusable loading indicator overlay.
 *
 * Usage:
 * ```html
 * <app-loading-spinner [isLoading]="isSubmitting" [overlay]="true" />
 * ```
 */
@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  template: `
    @if (isLoading()) {
      <div class="spinner-container" [class.overlay]="overlay()">
        <div class="spinner">
          <div class="spinner-ring"></div>
        </div>
        @if (message()) {
          <p class="spinner-message">{{ message() }}</p>
        }
      </div>
    }
  `,
  styleUrl: './loading-spinner.component.scss'
})
export class LoadingSpinnerComponent {
  /** Controls visibility of the spinner */
  readonly isLoading = input<boolean>(false);

  /** Whether to show as a full overlay */
  readonly overlay = input<boolean>(false);

  /** Optional message below the spinner */
  readonly message = input<string>('');
}

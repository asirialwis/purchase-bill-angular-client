import { Component, inject } from '@angular/core';
import { NotificationService, Notification } from '../../../core/services/notification.service';

/**
 * NotificationComponent — Global toast notification display.
 * Subscribes to NotificationService signals and renders toast messages.
 *
 * Place once in the root AppComponent template:
 * ```html
 * <app-notification />
 * ```
 */
@Component({
  selector: 'app-notification',
  standalone: true,
  template: `
    <div class="notification-container" aria-live="polite">
      @for (notification of notificationService.notifications(); track notification.id) {
        <div
          class="notification-toast"
          [class]="'notification-toast notification-' + notification.type"
          role="alert"
        >
          <div class="notification-icon">
            @switch (notification.type) {
              @case ('success') { <span>✓</span> }
              @case ('error') { <span>✕</span> }
              @case ('warning') { <span>⚠</span> }
              @case ('info') { <span>ℹ</span> }
            }
          </div>
          <p class="notification-message">{{ notification.message }}</p>
          <button
            class="notification-close"
            (click)="notificationService.dismiss(notification.id)"
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      }
    </div>
  `,
  styleUrl: './notification.component.scss'
})
export class NotificationComponent {
  protected readonly notificationService = inject(NotificationService);
}

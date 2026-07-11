import { Injectable, signal, computed } from '@angular/core';

/**
 * Notification types for visual distinction.
 */
export type NotificationType = 'success' | 'error' | 'info' | 'warning';

/**
 * A single notification message.
 */
export interface Notification {
  id: number;
  message: string;
  type: NotificationType;
}

/**
 * NotificationService manages toast notification state using Angular signals.
 * Components subscribe to the notifications signal for reactive UI updates.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private counter = 0;
  private readonly AUTO_DISMISS_MS = 5000;

  /** Signal holding active notifications */
  private readonly _notifications = signal<Notification[]>([]);

  /** Publicly exposed computed signal */
  readonly notifications = computed(() => this._notifications());

  /**
   * Show a success toast notification.
   */
  showSuccess(message: string): void {
    this.addNotification(message, 'success');
  }

  /**
   * Show an error toast notification.
   */
  showError(message: string): void {
    this.addNotification(message, 'error');
  }

  /**
   * Show an info toast notification.
   */
  showInfo(message: string): void {
    this.addNotification(message, 'info');
  }

  /**
   * Show a warning toast notification.
   */
  showWarning(message: string): void {
    this.addNotification(message, 'warning');
  }

  /**
   * Dismiss a specific notification by ID.
   */
  dismiss(id: number): void {
    this._notifications.update(current =>
      current.filter(n => n.id !== id)
    );
  }

  /**
   * Add a notification and schedule auto-dismiss.
   */
  private addNotification(message: string, type: NotificationType): void {
    const id = ++this.counter;
    const notification: Notification = { id, message, type };

    this._notifications.update(current => [...current, notification]);

    // Auto-dismiss after timeout
    setTimeout(() => this.dismiss(id), this.AUTO_DISMISS_MS);
  }
}

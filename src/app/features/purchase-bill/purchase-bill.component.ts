import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { PurchaseBillItem, BillSummary } from '../../core/models/purchase-bill.model';
import { BillFormComponent } from './components/bill-form/bill-form.component';
import { BillTableComponent } from './components/bill-table/bill-table.component';
import { BillSummaryComponent } from './components/bill-summary/bill-summary.component';

/**
 * PurchaseBillComponent — Container component for the Purchase Bill feature.
 *
 * Manages the state of added items and passes data down to
 * child components via inputs. Follows smart/dumb component pattern:
 * - This component (smart) manages state
 * - Child components (dumb) receive data via inputs and emit events
 */
@Component({
  selector: 'app-purchase-bill',
  standalone: true,
  imports: [
    CommonModule,
    BillFormComponent,
    BillTableComponent,
    BillSummaryComponent
  ],
  templateUrl: './purchase-bill.component.html',
  styleUrl: './purchase-bill.component.scss'
})
export class PurchaseBillComponent {
  private readonly authService = inject(AuthService);

  /** Signal holding all added bill items */
  readonly billItems = signal<PurchaseBillItem[]>([]);

  /** Computed summary derived from bill items */
  readonly summary = computed<BillSummary>(() => {
    const items = this.billItems();
    return {
      totalItems: items.length,
      totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0)
    };
  });

  /**
   * Handle item added from the bill form.
   * Appends the new item to the items list.
   */
  onItemAdded(item: PurchaseBillItem): void {
    this.billItems.update(current => [...current, item]);
  }

  /**
   * Handle item removal from the table.
   */
  onItemRemoved(index: number): void {
    this.billItems.update(current =>
      current.filter((_, i) => i !== index)
    );
  }

  /**
   * Logout handler.
   */
  onLogout(): void {
    this.authService.logout();
  }
}

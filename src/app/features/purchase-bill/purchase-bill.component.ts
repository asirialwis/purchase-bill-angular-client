import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { PurchaseBillItem, BillSummary } from '../../core/models/purchase-bill.model';
import { BillFormComponent } from './components/bill-form/bill-form.component';
import { BillTableComponent } from './components/bill-table/bill-table.component';
import { BillSummaryComponent } from './components/bill-summary/bill-summary.component';

/**
 * PurchaseBillComponent — Container component matching the PDF design.
 *
 * Layout:
 * - Blue header bar with "Purchase Bill"
 * - Tab navigation (Header, Details, Notes, Documents)
 * - Main content: form + table on the left, summary sidebar on the right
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
  readonly authService = inject(AuthService);
  readonly username = this.authService.username;

  /** Signal holding all added bill items */
  readonly billItems = signal<PurchaseBillItem[]>([]);

  /** Active tab in the top navigation */
  readonly activeTab = signal<string>('Details');
  readonly tabs = ['Header', 'Details', 'Notes', 'Documents'];

  /** Active sub-tab */
  readonly activeSubTab = signal<string>('Items');
  readonly subTabs = ['Items', 'Accounts', 'Taxes'];

  /** Computed full summary derived from bill items */
  readonly summary = computed<BillSummary>(() => {
    const items = this.billItems();
    const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
    const grossTotal = items.reduce((sum, item) => sum + item.totalSelling, 0);
    const itemDiscount = items.reduce((sum, item) => {
      const subtotal = item.standardCost * item.quantity;
      return sum + (subtotal * item.discountPercent / 100);
    }, 0);
    const totalCostSum = items.reduce((sum, item) => sum + item.totalCost, 0);
    const totalBeforeTax = totalCostSum;

    return {
      itemSummary: {
        totalItems: items.length,
        totalQty
      },
      financialSummary: {
        grossTotal,
        itemDiscount,
        overallDiscount: 0,
        totalDiscounts: itemDiscount,
        totalBeforeTax
      },
      taxSummary: {
        totalTax: 0,
        suspendedTax: 0
      },
      netTotal: totalBeforeTax
    };
  });

  /** Handle item added from the bill form */
  onItemAdded(item: PurchaseBillItem): void {
    this.billItems.update(current => [...current, item]);
  }

  /** Handle item removal from the table */
  onItemRemoved(index: number): void {
    this.billItems.update(current => current.filter((_, i) => i !== index));
  }

  /** Set active tab */
  setTab(tab: string): void {
    this.activeTab.set(tab);
  }

  /** Set active sub-tab */
  setSubTab(tab: string): void {
    this.activeSubTab.set(tab);
  }

  /** Logout handler */
  onLogout(): void {
    this.authService.logout();
  }
}

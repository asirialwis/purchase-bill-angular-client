import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PurchaseBillItem } from '../../../../core/models/purchase-bill.model';
import { DataTableComponent, TableColumn } from '../../../../shared/components/data-table/data-table.component';

/**
 * BillTableComponent — Displays added purchase bill items in a table.
 *
 * Uses the reusable DataTableComponent internally.
 * Adds a delete action column.
 */
@Component({
  selector: 'app-bill-table',
  standalone: true,
  imports: [CommonModule, DataTableComponent],
  template: `
    <div class="bill-table-wrapper">
      <app-data-table
        [columns]="columns"
        [data]="items()"
        emptyMessage="No items added yet. Use the form to add items."
      />

      @if (items().length > 0) {
        <!-- Custom action overlay for delete buttons -->
        <div class="action-buttons">
          @for (item of items(); track $index; let i = $index) {
            <button
              class="btn-delete"
              (click)="onRemove(i)"
              [attr.aria-label]="'Remove ' + item.item"
              [title]="'Remove ' + item.item"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              </svg>
            </button>
          }
        </div>
      }
    </div>
  `,
  styleUrl: './bill-table.component.scss'
})
export class BillTableComponent {
  /** Items to display in the table */
  readonly items = input<PurchaseBillItem[]>([]);

  /** Event emitted when an item is removed */
  readonly itemRemoved = output<number>();

  /** Table column definitions */
  readonly columns: TableColumn[] = [
    { key: 'item', header: 'Item' },
    { key: 'batch', header: 'Batch' },
    { key: 'standardCost', header: 'Std Cost', align: 'right', format: (v) => v?.toFixed(2) },
    { key: 'standardPrice', header: 'Std Price', align: 'right', format: (v) => v?.toFixed(2) },
    { key: 'quantity', header: 'Qty', align: 'center' },
    { key: 'discountPercent', header: 'Disc %', align: 'center', format: (v) => `${v}%` },
    { key: 'totalCost', header: 'Total Cost', align: 'right', format: (v) => v?.toFixed(2) },
    { key: 'totalSelling', header: 'Total Selling', align: 'right', format: (v) => v?.toFixed(2) }
  ];

  /**
   * Handle remove button click.
   */
  onRemove(index: number): void {
    this.itemRemoved.emit(index);
  }
}

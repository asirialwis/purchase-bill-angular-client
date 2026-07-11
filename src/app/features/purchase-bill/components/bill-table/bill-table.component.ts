import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PurchaseBillItem } from '../../../../core/models/purchase-bill.model';
import {
  DataTableComponent,
  TableColumn,
} from '../../../../shared/components/data-table/data-table.component';

/**
 * BillTableComponent — Displays added purchase bill items.
 * Columns :Item, Batch, Standard Cost, Standard Price, Margin, Qty, Free Qty, Discount, Total Cost, Total Selling
 */
@Component({
  selector: 'app-bill-table',
  standalone: true,
  imports: [CommonModule, DataTableComponent],
  template: `
    <div class="bill-table-container">
      <app-data-table
        [columns]="columns"
        [data]="items()"
        emptyMessage="No items added yet. Use the form above to add items."
      />
    </div>
  `,
  styleUrl: './bill-table.component.scss',
})
export class BillTableComponent {
  readonly items = input<PurchaseBillItem[]>([]);
  readonly itemRemoved = output<number>();

  /** Table column definitions matching */
  readonly columns: TableColumn[] = [
    { key: 'item', header: 'Item' },
    { key: 'batch', header: 'Batch' },
    { key: 'standardCost', header: 'Standard Cost', align: 'right', format: (v) => v?.toFixed(2) },
    {
      key: 'standardPrice',
      header: 'Standard Price',
      align: 'right',
      format: (v) => v?.toFixed(2),
    },
    { key: 'margin', header: 'Margin', align: 'right', format: (v) => v?.toFixed(2) },
    { key: 'quantity', header: 'Qty', align: 'center' },
    { key: 'freeQty', header: 'Free Qty', align: 'center' },
    { key: 'discountPercent', header: 'Discount', align: 'right', format: (v) => v?.toFixed(2) },
    {
      key: 'totalCost',
      header: 'Total Cost',
      align: 'right',
      format: (v) =>
        v?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    },
    {
      key: 'totalSelling',
      header: 'Total Selling',
      align: 'right',
      format: (v) =>
        v?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    },
  ];

  onRemove(index: number): void {
    this.itemRemoved.emit(index);
  }
}

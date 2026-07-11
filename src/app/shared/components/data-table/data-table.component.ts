import { Component, input, contentChild, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Column configuration for the DataTable.
 */
export interface TableColumn {
  key: string;
  header: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
  format?: (value: any, row: any) => string;
}

/**
 * DataTableComponent — A reusable, configurable data table.
 *
 * Usage:
 * ```html
 * <app-data-table [columns]="columns" [data]="items" [emptyMessage]="'No items added yet'" />
 * ```
 */
@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th class="row-number">#</th>
            @for (col of columns(); track col.key) {
              <th
                [style.width]="col.width || 'auto'"
                [style.text-align]="col.align || 'left'"
              >
                {{ col.header }}
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @if (data().length === 0) {
            <tr class="empty-row">
              <td [attr.colspan]="columns().length + 1">
                <div class="empty-state">
                  <span class="empty-icon">📋</span>
                  <p>{{ emptyMessage() }}</p>
                </div>
              </td>
            </tr>
          } @else {
            @for (row of data(); track $index; let i = $index) {
              <tr class="animate-fade-in-up" [style.animation-delay]="(i * 50) + 'ms'">
                <td class="row-number">{{ i + 1 }}</td>
                @for (col of columns(); track col.key) {
                  <td [style.text-align]="col.align || 'left'">
                    {{ col.format ? col.format(row[col.key], row) : row[col.key] }}
                  </td>
                }
              </tr>
            }
          }
        </tbody>
      </table>
    </div>
  `,
  styleUrl: './data-table.component.scss'
})
export class DataTableComponent {
  /** Column definitions */
  readonly columns = input<TableColumn[]>([]);

  /** Table data */
  readonly data = input<any[]>([]);

  /** Message when table is empty */
  readonly emptyMessage = input<string>('No data available');
}

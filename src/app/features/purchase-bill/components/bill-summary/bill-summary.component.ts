import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BillSummary } from '../../../../core/models/purchase-bill.model';

@Component({
  selector: 'app-bill-summary',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="summary-grid">
      <div class="summary-card">
        <div class="summary-icon items-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
            <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
          </svg>
        </div>
        <div class="summary-info">
          <span class="summary-label">Total Items</span>
          <span class="summary-value">{{ summary().totalItems }}</span>
        </div>
      </div>
      <div class="summary-card">
        <div class="summary-icon qty-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
        </div>
        <div class="summary-info">
          <span class="summary-label">Total Quantity</span>
          <span class="summary-value">{{ summary().totalQuantity }}</span>
        </div>
      </div>
    </div>
  `,
  styleUrl: './bill-summary.component.scss'
})
export class BillSummaryComponent {
  readonly summary = input.required<BillSummary>();
}

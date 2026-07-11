import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BillSummary } from '../../../../core/models/purchase-bill.model';

/**
 * BillSummaryComponent — Right sidebar summary panel.
 *
 * Sections:
 * - Summary (header with icon)
 * - Item Summary (ℹ): Total Items, Total Qty
 * - Financial Summary ($): Gross Total, Item Discount, Overall Discount, Total Discounts, Total Before Tax
 * - Tax Summary (ℹ): Total Tax, Suspended Tax
 * - Net Total: Rs. amount
 */
@Component({
  selector: 'app-bill-summary',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="summary-panel">
      <!-- Summary Header -->
      <div class="summary-header">
        <svg
          class="summary-header-icon"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <line x1="3" y1="9" x2="21" y2="9" />
          <line x1="9" y1="21" x2="9" y2="9" />
        </svg>
        <span class="summary-header-title">Summary</span>
      </div>

      <!-- Item Summary -->
      <div class="summary-section">
        <div class="section-header">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
            <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
          </svg>
          <span class="section-title">Item Summary</span>
          <button class="info-btn" title="Item summary information">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </button>
        </div>
        <div class="section-row">
          <span class="row-label">Total Items</span>
          <span class="row-value">{{ summary().itemSummary.totalItems }}</span>
        </div>
        <div class="section-row">
          <span class="row-label">Total Qty</span>
          <span class="row-value">{{ summary().itemSummary.totalQty }}</span>
        </div>
      </div>

      <!-- Financial Summary -->
      <div class="summary-section">
        <div class="section-header">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <line x1="12" y1="1" x2="12" y2="23" />
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
          <span class="section-title">Financial Summary</span>
        </div>
        <div class="section-row">
          <span class="row-label">Gross Total</span>
          <span class="row-value">{{
            summary().financialSummary.grossTotal | number: '1.2-2'
          }}</span>
        </div>
        <div class="section-row">
          <span class="row-label">Item Discount</span>
          <span class="row-value">{{
            summary().financialSummary.itemDiscount | number: '1.2-2'
          }}</span>
        </div>
        <div class="section-row">
          <span class="row-label">
            Overall Discount
            <button class="info-btn small" title="Add overall discount">
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="16" />
                <line x1="8" y1="12" x2="16" y2="12" />
              </svg>
            </button>
          </span>
          <span class="row-value">{{
            summary().financialSummary.overallDiscount | number: '1.2-2'
          }}</span>
        </div>
        <div class="section-row">
          <span class="row-label">Total Discounts</span>
          <span class="row-value">{{
            summary().financialSummary.totalDiscounts | number: '1.2-2'
          }}</span>
        </div>
        <div class="section-row">
          <span class="row-label">Total Before Tax</span>
          <span class="row-value">{{
            summary().financialSummary.totalBeforeTax | number: '1.2-2'
          }}</span>
        </div>
      </div>

      <!-- Tax Summary -->
      <div class="summary-section">
        <div class="section-header">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M8 14s1.5 2 4 2 4-2 4-2" />
            <line x1="9" y1="9" x2="9.01" y2="9" />
            <line x1="15" y1="9" x2="15.01" y2="9" />
          </svg>
          <span class="section-title">Tax Summary</span>
          <button class="info-btn" title="Tax summary information">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </button>
        </div>
        <div class="section-row">
          <span class="row-label">Total Tax</span>
          <span class="row-value">{{ summary().taxSummary.totalTax | number: '1.2-2' }}</span>
        </div>
        <div class="section-row">
          <span class="row-label">Suspended Tax</span>
          <span class="row-value">{{ summary().taxSummary.suspendedTax | number: '1.2-2' }}</span>
        </div>
      </div>

      <!-- Net Total -->
      <div class="summary-section net-total-section">
        <div class="section-header">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
          </svg>
          <span class="section-title">Net Total</span>
        </div>
        <div class="net-total-value">Rs. {{ summary().netTotal | number: '1.2-2' }}</div>
      </div>
    </div>
  `,
  styleUrl: './bill-summary.component.scss',
})
export class BillSummaryComponent {
  readonly summary = input.required<BillSummary>();
}

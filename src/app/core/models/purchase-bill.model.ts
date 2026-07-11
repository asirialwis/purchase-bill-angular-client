/**
 * Purchase bill item model — represents a single line item in the bill.
 */
export interface PurchaseBillItem {
  item: string;
  batch: string;
  batchCode: string;
  standardCost: number;
  standardPrice: number;
  quantity: number;
  discountPercent: number;
  totalCost: number;
  totalSelling: number;
}

/**
 * Summary statistics for the purchase bill.
 */
export interface BillSummary {
  totalItems: number;
  totalQuantity: number;
}

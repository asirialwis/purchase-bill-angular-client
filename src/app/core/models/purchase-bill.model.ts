/**
 * Purchase bill item model — represents a single line item in the bill.
 */
export interface PurchaseBillItem {
  item: string;
  batch: string;
  batchCode: string;
  standardCost: number;
  standardPrice: number;
  margin: number;
  quantity: number;
  freeQty: number;
  discountPercent: number;
  totalCost: number;
  totalSelling: number;
}

/**
 * Item summary section of the bill.
 */
export interface ItemSummary {
  totalItems: number;
  totalQty: number;
}

/**
 * Financial summary section of the bill.
 */
export interface FinancialSummary {
  grossTotal: number;
  itemDiscount: number;
  overallDiscount: number;
  totalDiscounts: number;
  totalBeforeTax: number;
}

/**
 * Tax summary section of the bill.
 */
export interface TaxSummary {
  totalTax: number;
  suspendedTax: number;
}

/**
 * Complete bill summary combining all sections.
 */
export interface BillSummary {
  itemSummary: ItemSummary;
  financialSummary: FinancialSummary;
  taxSummary: TaxSummary;
  netTotal: number;
}

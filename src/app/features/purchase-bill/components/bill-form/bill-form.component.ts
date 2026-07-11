import { Component, inject, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LocationService } from '../../../../core/services/location.service';
import { LocationDetail } from '../../../../core/models/location.model';
import { PurchaseBillItem } from '../../../../core/models/purchase-bill.model';
import { NotificationService } from '../../../../core/services/notification.service';

/**
 * BillFormComponent — Purchase bill item entry form matching the PDF design.
 *
 * Layout: All fields in horizontal rows like the original design.
 * Row 1: Item*, Batch, Standard Cost, Standard Price (New+), Margin, Qty, Free Qty
 * Row 2: Discount, Total Cost, Total Selling, Add+ button
 */
@Component({
  selector: 'app-bill-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './bill-form.component.html',
  styleUrl: './bill-form.component.scss'
})
export class BillFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly locationService = inject(LocationService);
  private readonly notificationService = inject(NotificationService);

  /** Output event when an item is added */
  readonly itemAdded = output<PurchaseBillItem>();

  /** Available fruit items for autocomplete */
  readonly availableItems = [
    'Mango', 'Apple', 'Banana', 'Orange', 'Grapes', 'Kiwi', 'Strawberry'
  ];

  /** Filtered items for autocomplete dropdown */
  readonly filteredItems = signal<string[]>([]);
  readonly showAutocomplete = signal(false);

  /** Locations loaded from the backend */
  readonly locations = signal<LocationDetail[]>([]);
  readonly isLoadingLocations = signal(true);

  /** Computed totals */
  readonly totalCost = signal<number>(0);
  readonly totalSelling = signal<number>(0);
  readonly margin = signal<number>(0);

  /** Bill form */
  readonly billForm: FormGroup = this.fb.group({
    item: ['', [Validators.required]],
    batch: ['', [Validators.required]],
    standardCost: [null, [Validators.required, Validators.min(0.01)]],
    standardPrice: [null, [Validators.required, Validators.min(0.01)]],
    quantity: [null, [Validators.required, Validators.min(1)]],
    freeQty: [0],
    discountPercent: [0, [Validators.required, Validators.min(0), Validators.max(100)]]
  });

  constructor() {
    this.loadLocations();
    this.billForm.valueChanges.subscribe(() => this.calculateTotals());
  }

  private loadLocations(): void {
    this.isLoadingLocations.set(true);
    this.locationService.getLocations().subscribe({
      next: (locations) => {
        this.locations.set(locations);
        this.isLoadingLocations.set(false);
      },
      error: () => {
        this.isLoadingLocations.set(false);
        this.notificationService.showError('Failed to load batch locations.');
      }
    });
  }

  onItemInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value.toLowerCase();
    if (value.length > 0) {
      this.filteredItems.set(
        this.availableItems.filter(item => item.toLowerCase().includes(value))
      );
      this.showAutocomplete.set(this.filteredItems().length > 0);
    } else {
      this.filteredItems.set(this.availableItems);
      this.showAutocomplete.set(true);
    }
  }

  selectItem(item: string): void {
    this.billForm.patchValue({ item });
    this.showAutocomplete.set(false);
  }

  onItemFocus(): void {
    const value = this.billForm.get('item')?.value?.toLowerCase() || '';
    this.filteredItems.set(
      value.length > 0
        ? this.availableItems.filter(i => i.toLowerCase().includes(value))
        : this.availableItems
    );
    this.showAutocomplete.set(true);
  }

  onItemBlur(): void {
    setTimeout(() => this.showAutocomplete.set(false), 200);
  }

  /**
   * Calculate totals:
   * Total Cost = (Standard Cost × Quantity) × (1 - Discount/100)
   * Total Selling = Standard Price × Quantity
   * Margin = Standard Price - Standard Cost
   */
  private calculateTotals(): void {
    const { standardCost, standardPrice, quantity, discountPercent } = this.billForm.value;

    if (standardCost && standardPrice) {
      this.margin.set(standardPrice - standardCost);
    } else {
      this.margin.set(0);
    }

    if (standardCost && quantity) {
      const subtotal = standardCost * quantity;
      const discount = discountPercent || 0;
      this.totalCost.set(subtotal - (subtotal * discount / 100));
    } else {
      this.totalCost.set(0);
    }

    if (standardPrice && quantity) {
      this.totalSelling.set(standardPrice * quantity);
    } else {
      this.totalSelling.set(0);
    }
  }

  onAdd(): void {
    if (this.billForm.invalid) {
      Object.values(this.billForm.controls).forEach(c => c.markAsTouched());
      return;
    }

    const itemValue = this.billForm.get('item')?.value;
    if (!this.availableItems.includes(itemValue)) {
      this.notificationService.showWarning('Please select a valid item from the list.');
      return;
    }

    const formValue = this.billForm.value;
    const selectedLocation = this.locations().find(
      l => l.location_Code === formValue.batch
    );

    const item: PurchaseBillItem = {
      item: formValue.item,
      batch: selectedLocation?.location_Name || formValue.batch,
      batchCode: formValue.batch,
      standardCost: formValue.standardCost,
      standardPrice: formValue.standardPrice,
      margin: this.margin(),
      quantity: formValue.quantity,
      freeQty: formValue.freeQty || 0,
      discountPercent: formValue.discountPercent || 0,
      totalCost: this.totalCost(),
      totalSelling: this.totalSelling()
    };

    this.itemAdded.emit(item);
    this.notificationService.showSuccess(`${item.item} added successfully!`);
    this.billForm.reset({ discountPercent: 0, freeQty: 0 });
    this.totalCost.set(0);
    this.totalSelling.set(0);
    this.margin.set(0);
  }

  hasError(controlName: string): boolean {
    const control = this.billForm.get(controlName);
    return !!control && control.invalid && control.touched;
  }

  getError(controlName: string): string {
    const control = this.billForm.get(controlName);
    if (!control || !control.errors) return '';
    if (control.errors['required']) return 'Required';
    if (control.errors['min']) return `Min: ${control.errors['min'].min}`;
    if (control.errors['max']) return `Max: ${control.errors['max'].max}`;
    return 'Invalid';
  }
}

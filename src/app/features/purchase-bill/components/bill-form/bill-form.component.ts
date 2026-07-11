import { Component, inject, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LocationService } from '../../../../core/services/location.service';
import { LocationDetail } from '../../../../core/models/location.model';
import { PurchaseBillItem } from '../../../../core/models/purchase-bill.model';
import { NotificationService } from '../../../../core/services/notification.service';


/**
 * BillFormComponent — Purchase bill item entry form.
 *
 * Features:
 * - Item autocomplete from predefined fruit list
 * - Batch dropdown populated from LocationService
 * - Real-time calculation of Total Cost and Total Selling
 * - Form validation
 * - Emits itemAdded event on successful submission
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

  /** Whether autocomplete dropdown is visible */
  readonly showAutocomplete = signal(false);

  /** Locations loaded from the backend */
  readonly locations = signal<LocationDetail[]>([]);

  /** Loading state for locations */
  readonly isLoadingLocations = signal(true);

  /** Computed totals */
  readonly totalCost = signal<number>(0);
  readonly totalSelling = signal<number>(0);

  /** Bill form with all fields */
  readonly billForm: FormGroup = this.fb.group({
    item: ['', [Validators.required]],
    batch: ['', [Validators.required]],
    standardCost: [null, [Validators.required, Validators.min(0.01)]],
    standardPrice: [null, [Validators.required, Validators.min(0.01)]],
    quantity: [null, [Validators.required, Validators.min(1)]],
    discountPercent: [0, [Validators.required, Validators.min(0), Validators.max(100)]]
  });

  constructor() {
    // Load locations on init
    this.loadLocations();

    // Subscribe to value changes for real-time calculations
    this.billForm.valueChanges.subscribe(() => {
      this.calculateTotals();
    });
  }

  /**
   * Load locations from the backend for the Batch dropdown.
   */
  private loadLocations(): void {
    this.isLoadingLocations.set(true);
    this.locationService.getLocations().subscribe({
      next: (locations) => {
        this.locations.set(locations);
        this.isLoadingLocations.set(false);
        // console.log('Locations loaded:', locations);
      },
      error: () => {
        this.isLoadingLocations.set(false);
        this.notificationService.showError('Failed to load batch locations.');
      }
    });
  }

  /**
   * Filter items based on user input for autocomplete.
   */
  onItemInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value.toLowerCase();
    if (value.length > 0) {
      this.filteredItems.set(
        this.availableItems.filter(item =>
          item.toLowerCase().includes(value)
        )
      );
      this.showAutocomplete.set(this.filteredItems().length > 0);
    } else {
      this.filteredItems.set(this.availableItems);
      this.showAutocomplete.set(true);
    }
  }

  /**
   * Handle item selection from autocomplete dropdown.
   */
  selectItem(item: string): void {
    this.billForm.patchValue({ item });
    this.showAutocomplete.set(false);
  }

  /**
   * Show all items on focus.
   */
  onItemFocus(): void {
    const value = this.billForm.get('item')?.value?.toLowerCase() || '';
    if (value.length > 0) {
      this.filteredItems.set(
        this.availableItems.filter(i => i.toLowerCase().includes(value))
      );
    } else {
      this.filteredItems.set(this.availableItems);
    }
    this.showAutocomplete.set(true);
  }

  /**
   * Hide autocomplete on blur (with delay for click events).
   */
  onItemBlur(): void {
    setTimeout(() => this.showAutocomplete.set(false), 200);
  }

  /**
   * Calculate Total Cost and Total Selling based on form values.
   *
   * Total Cost = (Standard Cost × Quantity) - (Standard Cost × Quantity × Discount/100)
   * Total Selling = Standard Price × Quantity
   */
  private calculateTotals(): void {
    const { standardCost, standardPrice, quantity, discountPercent } = this.billForm.value;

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

  /**
   * Handle form submission.
   * Validates, emits the item, and resets the form.
   */
  onAdd(): void {
    if (this.billForm.invalid) {
      Object.values(this.billForm.controls).forEach(c => c.markAsTouched());
      return;
    }

    // Validate that the item is from the predefined list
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
      quantity: formValue.quantity,
      discountPercent: formValue.discountPercent || 0,
      totalCost: this.totalCost(),
      totalSelling: this.totalSelling()
    };

    this.itemAdded.emit(item);
    this.notificationService.showSuccess(`${item.item} added successfully!`);

    // Reset form but keep batch selection
    this.billForm.reset({ discountPercent: 0 });
    this.totalCost.set(0);
    this.totalSelling.set(0);
  }

  /**
   * Helper to check if a control has an error and is touched.
   */
  hasError(controlName: string): boolean {
    const control = this.billForm.get(controlName);
    return !!control && control.invalid && control.touched;
  }

  /**
   * Get error message for a form control.
   */
  getError(controlName: string): string {
    const control = this.billForm.get(controlName);
    if (!control || !control.errors) return '';

    if (control.errors['required']) return 'This field is required';
    if (control.errors['min']) return `Minimum value is ${control.errors['min'].min}`;
    if (control.errors['max']) return `Maximum value is ${control.errors['max'].max}`;
    if (control.errors['email']) return 'Invalid email format';

    return 'Invalid value';
  }
}

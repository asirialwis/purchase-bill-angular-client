import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormControl
} from '@angular/forms';

/**
 * InputFieldComponent — A reusable form input wrapper that handles
 * label rendering, validation error display, and consistent styling.
 *
 * Implements ControlValueAccessor to integrate with Angular reactive forms.
 *
 * Usage:
 * ```html
 * <app-input-field
 *   label="Email"
 *   type="email"
 *   placeholder="Enter your email"
 *   [control]="form.controls.email"
 *   [errorMessages]="{ required: 'Email is required', email: 'Invalid email' }"
 * />
 * ```
 */
@Component({
  selector: 'app-input-field',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="field-group">
      @if (label()) {
        <label class="field-label" [for]="fieldId()">
          {{ label() }}
          @if (required()) {
            <span class="required-mark">*</span>
          }
        </label>
      }
      <div class="field-wrapper">
        <input
          [id]="fieldId()"
          [type]="type()"
          [placeholder]="placeholder()"
          [formControl]="control()"
          [attr.autocomplete]="autocomplete()"
          class="field-input"
          [class.has-error]="control().invalid && control().touched"
        />
      </div>
      @if (control().invalid && control().touched) {
        <div class="field-errors animate-fade-in">
          @for (errorKey of objectKeys(control().errors || {}); track errorKey) {
            @if (errorMessages()[errorKey]) {
              <span class="field-error">{{ errorMessages()[errorKey] }}</span>
            }
          }
        </div>
      }
    </div>
  `,
  styleUrl: './input-field.component.scss'
})
export class InputFieldComponent {
  /** Label text for the field */
  readonly label = input<string>('');

  /** HTML input type */
  readonly type = input<string>('text');

  /** Placeholder text */
  readonly placeholder = input<string>('');

  /** Unique ID for the input element */
  readonly fieldId = input<string>(`field-${Math.random().toString(36).slice(2, 9)}`);

  /** The FormControl to bind to */
  readonly control = input.required<FormControl>();

  /** Map of validation error keys to user-friendly messages */
  readonly errorMessages = input<Record<string, string>>({});

  /** Whether to show required indicator */
  readonly required = input<boolean>(false);

  /** Autocomplete attribute value */
  readonly autocomplete = input<string>('off');

  /** Helper to iterate object keys in template */
  protected readonly objectKeys = Object.keys;
}

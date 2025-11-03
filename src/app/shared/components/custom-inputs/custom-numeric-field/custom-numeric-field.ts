import { CommonModule } from '@angular/common';
import { Component, EventEmitter, forwardRef, Input, Output } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-custom-numeric-field',
  imports: [FormsModule, CommonModule],
  templateUrl: './custom-numeric-field.html',
  styleUrl: './custom-numeric-field.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomNumericField),
      multi: true,
    },
  ],
})
export class CustomNumericField implements ControlValueAccessor {
  @Input() formControlName: any = '';
  @Input() name!: any;
  @Input() label!: any;
  @Input() Required?: any;
  @Input() showAsterisk: any = true;
  @Input() Pattern!: any | RegExp;
  @Input() Icon?: any;
  @Input() ActionClear: any = false;
  @Input() Class?: any;
  @Input() customValidation?: (value: string) => boolean;
  @Output() TextValue = new EventEmitter<string>();
  @Input() MinLength?: any = 0;
  @Input() MaxLength?: any;
  @Input() allowDecimal: boolean = false;

  value: string = '';
  isValid: boolean | null = null;

  errorMessage: string = '';

  @Input() requiredErrorMessage: any = 'Este campo es obligatorio.';
  @Input() minLengthErrorMessage: any = `Debe tener al menos ${this.MinLength} caracteres`;
  @Input() customErrorMessage: any = 'El valor ingresado no es válido.';

  onChange = (value: string) => {};
  onTouched = () => {};
  writeValue(value: string): void {
    this.value = value ? value.trim() : '';
    this.TextValue.emit(this.value);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  onInputChange(event: Event) {
    const target = event.target as HTMLInputElement;
    let value = target.value;

    if (this.allowDecimal) {
      // 🔹 Permite números y UN solo punto decimal
      value = value.replace(/[^0-9.]/g, '');
      const parts = value.split('.');
      if (parts.length > 2) {
        value = parts[0] + '.' + parts.slice(1).join('');
      }
      if (value.startsWith('.')) {
        value = '0' + value;
      }
    } else {
      // 🔹 Solo números enteros
      value = value.replace(/[^0-9]/g, '');
    }

    this.value = value;
    target.value = value;

    this.TextValue.emit(this.value);
    this.onChange(this.value);
    this.onTouched();
  }

  onBlur() {
    this.validate();
    this.onTouched();
  }

  get isRequiredValid(): boolean {
    if (this.Required && !this.value) return false;
    return true;
  }

  validate() {
    if (!this.Required && !this.value) {
      this.isValid = null;
      this.errorMessage = '';
      return;
    }

    if (!this.isRequiredValid) {
      this.isValid = false;
      this.errorMessage = this.requiredErrorMessage;

      return;
    }

    if (this.MinLength && this.value && this.value.length < this.MinLength) {
      this.isValid = false;
      this.errorMessage = this.minLengthErrorMessage;
      return;
    }

    if (this.customValidation && !this.customValidation(this.value)) {
      this.isValid = false;
      this.errorMessage = this.customErrorMessage;
      return;
    }

    this.isValid = true;
    this.errorMessage = '';
  }

  clearTextField() {
    this.onTouched();
    this.value = '';
    this.onChange(this.value);
    this.TextValue.emit(this.value);
    this.validate();
  }

  reset(): void {
    this.value = '';
    this.TextValue.emit(this.value);
    this.onChange(this.value);
    this.isValid = null;
    this.errorMessage = '';
    this.onTouched();
  }
}

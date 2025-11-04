import { CommonModule } from '@angular/common';
import { Component, EventEmitter, forwardRef, Input, Output } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-custom-text-field',
  imports: [FormsModule, CommonModule],
  templateUrl: './custom-text-field.html',
  styleUrl: './custom-text-field.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomTextField),
      multi: true,
    },
  ],
})
export class CustomTextField implements ControlValueAccessor {
  @Input() type: any = 'text';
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
  @Input() readonlyInput: boolean = false;
  @Input() disabledInput: boolean = false;

  value: string = '';
  showPassword: boolean = false;
  isValid: boolean | null = null;

  errorMessage: string = '';

  @Input() requiredErrorMessage: any = 'Este campo es obligatorio.';
  @Input() patternErrorMessage: any = 'El valor no cumple con el formato requerido.';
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
    this.value = target.value.trim();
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

  get isPatternValid(): boolean {
    if (this.Pattern && this.value) {
      const regex = new RegExp(this.Pattern);
      return regex.test(this.value);
    }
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
    if (!this.isPatternValid) {
      this.isValid = false;
      this.errorMessage = this.patternErrorMessage;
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

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }
}

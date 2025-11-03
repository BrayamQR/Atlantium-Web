import { CommonModule } from '@angular/common';
import { Component, EventEmitter, forwardRef, Input, Output } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-custom-checkbox',
  imports: [CommonModule],
  templateUrl: './custom-checkbox.html',
  styleUrl: './custom-checkbox.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomCheckbox),
      multi: true,
    },
  ],
})
export class CustomCheckbox implements ControlValueAccessor {
  @Input() formControlName: any = '';
  @Input() name!: any;
  @Input() label?: any;
  @Input() checked!: any;
  @Input() Class?: any;
  @Output() ValueChange = new EventEmitter<boolean>();
  @Input() disabled: any = false;

  value: boolean = false;

  private onChange: (value: boolean) => void = () => {};
  private onTouched: () => void = () => {};

  onCheckBoxChange(event: Event) {
    const target = event.target as HTMLInputElement;
    this.value = target.checked;
    this.ValueChange.emit(this.value);

    this.onChange(this.value);
    this.onTouched();

    this.ValueChange.emit(this.value);
  }

  writeValue(value: boolean): void {
    this.value = value;
    this.checked = value;
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  reset() {
    this.value = false;
    this.checked = false;
    this.onChange(false);
  }
}

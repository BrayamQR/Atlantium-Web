import { CommonModule } from '@angular/common';
import { Component, EventEmitter, forwardRef, Input, Output } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-custom-radio',
  imports: [CommonModule],
  templateUrl: './custom-radio.html',
  styleUrl: './custom-radio.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomRadio),
      multi: true,
    },
  ],
})
export class CustomRadio {
  @Input() formControlName: any = '';
  @Input() name!: any;
  @Input() label?: any;
  @Input() value!: any;
  @Input() checked!: any;
  @Input() Class?: any;
  @Output() ValueChange = new EventEmitter<any>();
  @Input() disabled: any = false;

  selectedValue: any;

  private onChange: (value: any) => void = () => {};
  private onTouched: () => void = () => {};

  onRadioChange(event: Event) {
    const target = event.target as HTMLInputElement;
    this.selectedValue = target.value;
    this.checked = true;
    this.ValueChange.emit(this.selectedValue);

    this.onChange(this.selectedValue);
    this.onTouched();
  }

  writeValue(value: any): void {
    this.selectedValue = value;
    this.checked = this.value === value;
  }

  registerOnChange(fn: (value: any) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}

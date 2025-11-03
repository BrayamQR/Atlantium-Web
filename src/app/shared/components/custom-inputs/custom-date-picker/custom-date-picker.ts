import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  EventEmitter,
  forwardRef,
  Input,
  Output,
  ViewChild,
} from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import flatpickr from 'flatpickr';
import { Spanish } from 'flatpickr/dist/l10n/es';
import monthSelectPlugin from 'flatpickr/dist/plugins/monthSelect/index';
import 'flatpickr/dist/plugins/monthSelect/style.css';

@Component({
  selector: 'app-custom-date-picker',
  imports: [CommonModule, FormsModule],
  templateUrl: './custom-date-picker.html',
  styleUrl: './custom-date-picker.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomDatePicker),
      multi: true,
    },
  ],
})
export class CustomDatePicker implements ControlValueAccessor {
  @Input() formControlName: any = '';
  @Input() name!: any;
  @Input() label!: any;
  @Input() Required?: any;
  @Input() Class?: any;
  @Input() showAsterisk: any = true;
  @Output() valueChanged = new EventEmitter<String | null>();
  @Input() dateFormat: string = 'd/m/Y';
  @Input() internalFormat: string = 'Y-m-d';

  fp: flatpickr.Instance | undefined;
  _required: boolean = false;
  value: string | null = null;
  isValid: boolean | null = null;
  errorMessage: string = '';

  @Input() requiredErrorMessage: string = 'Este campo es obligatorio.';

  @ViewChild('InputDatePicker') InputDatePicker!: ElementRef<HTMLImageElement>;

  ngOnInit() {
    this._required = this.Required !== undefined ? this.Required : false;
  }

  onChange = (value: string) => {};
  onTouched = () => {};
  writeValue(value: string): void {
    this.value = value ? value : '';

    if (this.fp) {
      this.fp.setDate(value, true);
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  onInputChange(event: Event) {
    const target = event.target as HTMLInputElement;
    this.value = target.value;
    this.valueChanged.emit(this.value);
    this.onChange(this.value);
    this.onTouched();
  }

  ngAfterViewInit() {
    const input = this.InputDatePicker.nativeElement;
    const isMonthYear =
      this.dateFormat === 'm/y' ||
      this.dateFormat === 'y-m' ||
      this.dateFormat === 'm/Y' ||
      this.dateFormat === 'Y-m';
    this.fp = flatpickr(input, {
      locale: {
        ...Spanish,
        firstDayOfWeek: 0,
      },
      enableTime: false,
      altInput: true,
      altFormat: this.dateFormat,
      dateFormat: this.internalFormat,
      disableMobile: true,
      plugins: isMonthYear
        ? [
            monthSelectPlugin({
              shorthand: false,
              dateFormat: this.internalFormat,
              altFormat: this.dateFormat,
              theme: 'dark',
            }),
          ]
        : [],
      onChange: (selectedDates, dateStr, instance) => {
        this.value = dateStr ? dateStr : '';
        this.onChange(this.value);
        this.valueChanged.emit(this.value);
        this.applyClasses(instance.altInput!);
        this.onTouched();
      },
      onClose: (selectedDates, dateStr, instance) => {
        this.value = dateStr ? dateStr : '';
        this.onChange(this.value);
        this.valueChanged.emit(this.value);
        this.validate();
        this.onTouched();
      },
    });
    this.applyClasses(this.fp.altInput!);
    if (this.fp && this.fp.altInput) {
      this.fp.altInput.addEventListener('blur', () => {
        this.onBlur();
      });
    }
  }
  onBlur() {
    if (this.fp && this.fp.altInput) {
      this.applyClasses(this.fp.altInput);
    }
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
      if (this.fp?.altInput) {
        this.applyClasses(this.fp.altInput);
      }
      return;
    }
    if (!this.isRequiredValid) {
      this.isValid = false;
      this.errorMessage = this.requiredErrorMessage;
      if (this.fp?.altInput) {
        this.applyClasses(this.fp.altInput);
      }
      return;
    }
    this.isValid = true;
    this.errorMessage = '';
    if (this.fp?.altInput) {
      this.applyClasses(this.fp.altInput);
    }
  }

  reset() {
    this.value = '';
    this.isValid = null;
    this.errorMessage = '';
    this.valueChanged.emit(this.value);
    this.onTouched();
  }

  clearTextField() {
    this.value = '';
    this.onChange(this.value);
    if (this.fp) {
      this.fp.setDate(this.value, true);
      this.validate();
      this.onBlur();
    }
    this.onTouched();
  }

  applyClasses(altInput: HTMLInputElement) {
    if (this.isValid == true) {
      altInput.classList.add(
        'border-green-500',
        'dark:border-green-400',
        'focus:border-green-500',
        'dark:focus:border-green-400'
      );
      altInput.classList.remove(
        'border-red-700',
        'dark:border-red-400',
        'focus:border-red-700',
        'dark:focus:border-red-400'
      );
      altInput.classList.remove('border-neutral-500', 'dark:border-neutral-600');
    } else if (this.isValid == false) {
      altInput.classList.add(
        'border-red-700',
        'dark:border-red-400',
        'focus:border-red-700',
        'dark:focus:border-red-400'
      );
      altInput.classList.remove(
        'border-green-500',
        'dark:border-green-400',
        'focus:border-green-500',
        'dark:focus:border-green-400'
      );
      altInput.classList.remove('border-neutral-500', 'dark:border-neutral-600');
    } else {
      altInput.classList.add('border-neutral-500', 'dark:border-neutral-600');
      altInput.classList.remove(
        'border-green-500',
        'dark:border-green-400',
        'focus:border-green-500',
        'dark:focus:border-green-400'
      );
      altInput.classList.remove(
        'border-red-700',
        'dark:border-red-400',
        'focus:border-red-700',
        'dark:focus:border-red-400'
      );
    }
  }
  ngOnDestroy() {
    if (this.fp) {
      this.fp.destroy();
      this.fp = undefined;
    }
  }
}

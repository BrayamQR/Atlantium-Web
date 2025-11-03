import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  forwardRef,
  HostListener,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';

import { SelectOptions } from '../../../../core/interfaces/select-options';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-custom-select',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './custom-select.html',
  styleUrl: './custom-select.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomSelect),
      multi: true,
    },
  ],
})
export class CustomSelect implements ControlValueAccessor, OnInit, OnChanges {
  @Input() label!: any;
  @Input() name!: any;
  @Input() formControlName!: any;
  @Input() options: any[] = [];
  @Input() Required?: any;
  @Input() showAsterisk: any = true;
  @Input() requiredErrorMessage: any = 'Campo obligatorio';
  @Input() Class?: any;
  @Output() valueChanged = new EventEmitter<number | null>();

  @ViewChild('selectContainer') selectContainer!: ElementRef;
  @ViewChild('optionsList') optionsList!: ElementRef;

  showOptions: boolean = false;
  value: number | null = null;
  textValue: string = '';
  openDown = false;
  isOverflowing: boolean = false;
  selectedIndex: number = -1;
  isValid: boolean | null = null;
  errorMessage: string = '';
  maxResults: number = 20;
  displayedOptions: SelectOptions[] = [];
  private scrollTimeout: any;
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.displayedOptions = this.options.slice(0, this.maxResults);
    this.scrollToSelectedOption();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['options'] && changes['options'].currentValue) {
      this.options = [...changes['options'].currentValue];
      this.displayedOptions = this.options.slice(0, this.maxResults);
      const selected = this.options.find((opt) => opt.value === this.value);
      this.textValue = selected ? selected.label : '';
      setTimeout(() => this.cdr.detectChanges(), 0);
    }
  }

  private handleScroll = () => {
    if (this.showOptions) {
      this.adjustDropdownPosition();
    }
  };

  private handleResize = () => {
    if (this.showOptions) {
      this.adjustDropdownPosition();
    }
  };

  ngAfterViewInit() {
    // 🔹 Detectar cambios iniciales
    this.adjustDropdownPosition();

    // 🔹 Escuchar scroll y resize (con captura en true para detectar scrolls dentro de contenedores)
    window.addEventListener('scroll', this.handleScroll, true);
    window.addEventListener('resize', this.handleResize);

    // 🔹 Detectar scroll dentro del dropdown (para lazy load)
    if (this.optionsList) {
      this.optionsList.nativeElement.addEventListener('scroll', () => {
        const { scrollTop, scrollHeight, clientHeight } = this.optionsList.nativeElement;
        if (scrollTop + clientHeight >= scrollHeight - 10) {
          this.loadMoreResults();
        }
      });
    }
  }

  ngOnDestroy() {
    // 🔹 Limpieza completa
    window.removeEventListener('scroll', this.handleScroll, true);
    window.removeEventListener('resize', this.handleResize);
  }

  onChange = (value: number | null) => {};
  onTouched = () => {};

  writeValue(value: number | null): void {
    this.value = value;
    const selected = this.options.find((option) => option.value === value);
    this.value = selected ? selected.value : null;
    this.displayedOptions = this.options.slice(0, this.maxResults);
    this.textValue = selected ? selected.label.trim() : '';
    this.valueChanged.emit(this.value);
    this.selectedIndex = this.options.findIndex((opt) =>
      opt.value === this.value ? this.value : ''
    );

    this.scrollToSelectedOption();
    this.cdr.detectChanges();
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  onInputChange(event: Event) {
    const target = event.target as HTMLInputElement;
    this.textValue = target.value.toUpperCase();
    this.valueChanged.emit(this.value);
    this.selectedIndex = this.options.findIndex((opt) => opt.value === this.value);
    this.onChange(this.value);
    this.onTouched();
  }

  onBlur() {
    this.validate();
    this.onTouched();
  }

  get isRequiredValid(): boolean {
    if (this.Required && !this.textValue) return false;
    return true;
  }

  validate() {
    if (!this.Required && !this.textValue) {
      this.isValid = null;
      this.errorMessage = '';
      return;
    }
    if (!this.isRequiredValid) {
      this.isValid = false;
      this.errorMessage = this.requiredErrorMessage;
      return;
    }
    this.isValid = true;
    this.errorMessage = '';
  }

  toggleOptions() {
    const dropdown = this.optionsList?.nativeElement;
    if (!dropdown) {
      this.showOptions = !this.showOptions;
      return;
    }
    if (!this.showOptions) {
      this.showOptions = true;
      this.cdr.detectChanges();
      requestAnimationFrame(() => {
        dropdown.style.top = '0px';
        dropdown.style.left = '0px';
        dropdown.style.opacity = '0';
        dropdown.style.transform = 'translateY(-10px)';
        this.adjustDropdownPosition();
        this.checkOverflow();
        this.scrollToSelectedOption();
        this.cdr.detectChanges();
        requestAnimationFrame(() => {
          dropdown.style.transition = 'transform 0.2s ease, opacity 0.2s ease';
          dropdown.style.opacity = '1';
          dropdown.style.transform = 'translateY(0)';
        });
      });
    } else {
      dropdown.style.transition = 'transform 0.2s ease, opacity 0.2s ease';
      dropdown.style.opacity = '0';
      dropdown.style.transform = 'translateY(-10px)';
      setTimeout(() => {
        this.showOptions = false;
        this.cdr.detectChanges();
      }, 200);
    }
  }

  closeDropdown() {
    const dropdown = this.optionsList?.nativeElement;
    if (!dropdown || !this.showOptions) return;
    dropdown.style.transition = 'transform 0.2s ease, opacity 0.2s ease';
    dropdown.style.opacity = '0';
    dropdown.style.transform = 'translateY(-10px)';
    dropdown.style.pointerEvents = 'none';
    setTimeout(() => {
      this.showOptions = false;
      dropdown.style.display = 'none';
      dropdown.style.pointerEvents = '';
      this.cdr.detectChanges();
    }, 200);
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event) {
    if (!this.showOptions) return;
    if (this.selectContainer && !this.selectContainer.nativeElement.contains(event.target)) {
      const selectedOption = this.options.find(
        (option) => option.label.toLowerCase() === this.textValue.toLowerCase()
      );
      if (selectedOption) {
        this.selectOption(selectedOption);
      }
      this.closeDropdown();
      if (!this.value) {
        this.clearTextField();
      }
    }
  }

  selectOption(option: SelectOptions) {
    if (!option.value) {
      this.clearTextField();
      return;
    }
    this.value = option.value;
    this.textValue = option.label;
    this.selectedIndex = this.options.findIndex((opt) => opt.value === option.value);
    this.scrollToSelectedOption();
    this.onChange(this.value);
    this.closeDropdown();
    this.valueChanged.emit(this.value);
    this.validate();
    this.onTouched();
  }

  onKeydown(event: KeyboardEvent) {
    if (!this.showOptions) return;
    const key = event.key;
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      const currentOptionIndex = this.options.findIndex(
        (option) => option.label.toLowerCase() === this.textValue.toLowerCase()
      );
      let nextIndex = currentOptionIndex;
      if (currentOptionIndex === -1) {
        nextIndex = 0;
      } else if (key === 'ArrowDown') {
        if (currentOptionIndex < this.options.length - 1) {
          nextIndex = currentOptionIndex + 1;
        } else {
          return;
        }
      } else if (key === 'ArrowUp') {
        if (currentOptionIndex > 0) {
          nextIndex = currentOptionIndex - 1;
        } else {
          return;
        }
      }
      const nextOption = this.options[nextIndex];
      this.textValue = nextOption.label;
      this.selectedIndex = nextIndex;
      this.scrollToSelectedOption();
      this.adjustDropdownPosition();
      event.preventDefault();
    } else if (/^[a-zA-Z]$/.test(key)) {
      const matchingOptions = this.options.filter((option) =>
        option.label.toLowerCase().startsWith(key.toLowerCase())
      );
      if (matchingOptions.length > 0) {
        const currentSelectedIndex = matchingOptions.findIndex(
          (option) => option.label.toLowerCase() === this.textValue.toLowerCase()
        );
        let nextOption;
        if (currentSelectedIndex === -1) {
          nextOption = matchingOptions[0];
        } else {
          nextOption = matchingOptions[(currentSelectedIndex + 1) % matchingOptions.length];
        }
        this.textValue = nextOption.label;
        this.selectedIndex = this.options.findIndex((option) => option.value === nextOption.value);
        this.scrollToSelectedOption();
        this.adjustDropdownPosition();
      }
      event.preventDefault();
    } else if (key === 'Escape') {
      this.closeDropdown();
      event.preventDefault();
    } else if (key === 'Enter') {
      const selectedOption = this.options.find(
        (option) => option.label.toLowerCase() === this.textValue.toLowerCase()
      );
      if (selectedOption) {
        this.selectOption(selectedOption);
      }
      event.preventDefault();
    }
  }

  clearTextField() {
    this.textValue = '';
    this.value = null;
    this.onChange(this.value);
    this.valueChanged.emit(this.value);
    this.selectedIndex = this.options.findIndex((opt) =>
      opt.value === this.value ? this.value : ''
    );
    this.onTouched();
    this.validate();
  }

  adjustDropdownPosition() {
    if (!this.selectContainer || !this.optionsList) return;

    const dropdown = this.optionsList.nativeElement;
    dropdown.style.visibility = 'hidden';
    dropdown.style.display = 'block';
    dropdown.style.position = 'fixed'; // 👈 Siempre fixed

    const rect = this.selectContainer.nativeElement.getBoundingClientRect();

    const screenHeight = window.innerHeight;
    const dropdownHeight = dropdown.offsetHeight;
    const spaceBelow = screenHeight - rect.bottom;
    const spaceAbove = rect.top;

    // Mantiene mismo ancho que el input
    dropdown.style.width = `${rect.width}px`;
    dropdown.style.left = `${rect.left}px`;

    // 👇 Decide si abrir hacia abajo o hacia arriba según el espacio disponible
    if (spaceBelow >= dropdownHeight) {
      this.openDown = true;
      dropdown.style.top = `${rect.bottom}px`;
      dropdown.style.bottom = '';
    } else if (spaceAbove >= dropdownHeight) {
      this.openDown = false;
      dropdown.style.top = '';
      dropdown.style.bottom = `${screenHeight - rect.top}px`;
    } else {
      // 👇 Si no hay suficiente espacio ni arriba ni abajo, ajusta altura y scroll
      this.openDown = spaceBelow >= spaceAbove;
      const maxDropdownHeight = Math.max(spaceBelow, spaceAbove);
      dropdown.style.maxHeight = `${maxDropdownHeight}px`;
      dropdown.style.overflowY = 'auto';
      dropdown.style.top = this.openDown ? `${rect.bottom}px` : '';
      dropdown.style.bottom = this.openDown ? '' : `${screenHeight - rect.top}px`;
    }

    dropdown.style.visibility = '';
    dropdown.style.display = '';
  }

  checkOverflow() {
    if (this.optionsList) {
      const dropdownHeight = this.optionsList.nativeElement.scrollHeight;
      const maxHeight = 288;
      this.isOverflowing = dropdownHeight > maxHeight;
    }
  }

  loadMoreResults() {
    const currentCount = this.displayedOptions.length;
    if (currentCount < this.options.length) {
      const nextResults = this.options.slice(currentCount, currentCount + this.maxResults);
      this.displayedOptions = [...this.displayedOptions, ...nextResults];
      this.cdr.detectChanges();
    }
  }

  private scrollToSelectedOption() {
    setTimeout(() => {
      if (!this.optionsList || this.selectedIndex < 0) return;

      const ul = this.optionsList.nativeElement.querySelector('ul');
      if (!ul) return;

      const optionElements = Array.from(ul.children) as HTMLElement[];
      const selectedItem = optionElements[this.selectedIndex];
      if (!selectedItem) return;

      const dropdown = this.optionsList.nativeElement;
      const dropdownHeight = dropdown.clientHeight;
      const itemTop = selectedItem.offsetTop;
      const maxScrollTop = dropdown.scrollHeight - dropdownHeight;
      let desiredScrollTop = itemTop;

      if (desiredScrollTop > maxScrollTop) {
        desiredScrollTop = maxScrollTop;
      }

      dropdown.scrollTop = desiredScrollTop;
    }, 0);
  }

  reset() {
    this.value = null;
    this.textValue = '';
    this.valueChanged.emit(this.value);
    this.isValid = null;
    this.errorMessage = '';
    this.selectedIndex = -1;
    this.onTouched();
  }
}

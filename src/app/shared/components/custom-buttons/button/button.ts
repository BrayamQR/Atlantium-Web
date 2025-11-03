import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  Output,
  ViewChild,
} from '@angular/core';

@Component({
  selector: 'app-button',
  imports: [CommonModule],
  templateUrl: './button.html',
  styleUrl: './button.css',
})
export class Button {
  @Input() btnClass?: any;
  @Input() bgColor?: any;
  @Input() hoverColor?: any;
  @Input() Icon?: any;
  @Input() Label?: any;
  @Output() Action: EventEmitter<void> = new EventEmitter<void>();
  @Input() disabled: any = false;
  @Input() Type?: any = 'button';
  @Input() Tooltip?: any;
  @Input() showTitle: any = false;
  @Input() Image?: any;
  @Input() bgDefault?: any = false;
  @Input() hoverDefault?: any = false;

  @ViewChild('button', { static: true }) button!: ElementRef<HTMLButtonElement>;

  tooltipVisible = false;
  tooltipX: number | null = null;
  tooltipY: number | null = null;

  private tooltipTimeout: any;

  private cdr = inject(ChangeDetectorRef);

  onClick() {
    this.tooltipVisible = false;
    this.Action.emit();
  }

  onMouseEnter() {
    const rect = this.button.nativeElement.getBoundingClientRect();
    this.tooltipX = rect.left + rect.width / 2;
    this.tooltipY = rect.top - 40;
    this.tooltipVisible = false;
    this.cdr.detectChanges();

    clearTimeout(this.tooltipTimeout);
    this.tooltipTimeout = setTimeout(() => {
      this.tooltipVisible = true;
      this.cdr.detectChanges();
    }, 10);
  }

  onMouseLeave() {
    this.tooltipVisible = false;
    clearTimeout(this.tooltipTimeout);
  }
}

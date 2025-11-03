import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  inject,
  input,
  Input,
  Output,
  ViewChild,
} from '@angular/core';

@Component({
  selector: 'app-button-fab',
  imports: [CommonModule],
  templateUrl: './button-fab.html',
  styleUrl: './button-fab.css',
})
export class ButtonFab {
  @Input() Tooltip?: any;
  @Input() Icon?: any;
  @Input() showTitle: any = false;
  @Input() btnClass?: any;
  @Input() bgColor?: any;
  @Input() bgDefault?: any = false;
  @Input() hoverColor?: any;
  @Input() hoverDefault?: any = false;
  @Input() disabled: any = false;
  @Input() Type?: any = 'button';

  @Output() Action: EventEmitter<void> = new EventEmitter<void>();

  @ViewChild('fabButton', { static: true }) fabButton!: ElementRef<HTMLButtonElement>;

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
    this.tooltipX = null;
    this.tooltipY = null;
    const rect = this.fabButton.nativeElement.getBoundingClientRect();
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

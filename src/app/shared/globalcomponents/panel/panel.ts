import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-panel',
  imports: [CommonModule],
  templateUrl: './panel.html',
  styleUrl: './panel.css',
})
export class Panel {
  @Input() TitlePanel?: any;
  @Input() Class?: any;
  @Input() Icon?: any;
  @Input() titleClass?: any;
  @Input() bodyClass?: any;
}

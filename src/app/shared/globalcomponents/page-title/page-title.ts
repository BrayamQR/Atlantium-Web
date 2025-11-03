import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-page-title',
  imports: [CommonModule],
  templateUrl: './page-title.html',
  styleUrl: './page-title.css',
})
export class PageTitle {
  @Input() Title: any = '';
  @Input() Class?: any;
}

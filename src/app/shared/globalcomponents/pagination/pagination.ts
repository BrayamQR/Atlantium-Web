import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgxPaginationModule } from 'ngx-pagination';

@Component({
  selector: 'app-pagination',
  imports: [NgxPaginationModule],
  templateUrl: './pagination.html',
  styleUrl: './pagination.css',
})
export class Pagination {
  @Input() filteredData: any[] = [];

  @Input() itemsPerPage: any = 0;
  @Output() pageChange = new EventEmitter<number>();
  inicioRegistro: number = 1;
  finRegistro: number = this.itemsPerPage;
  @Input() CurrentPage: any = 1;
  @Input() showCountItems: any = true;

  onPageChange(page: number) {
    this.CurrentPage = page;
    this.pageChange.emit(page);
    this.actualizarRangoRegistros();
  }

  actualizarRangoRegistros() {
    this.inicioRegistro = (this.CurrentPage - 1) * this.itemsPerPage + 1;
    this.finRegistro = Math.min(this.CurrentPage * this.itemsPerPage, this.filteredData.length);
  }
  ngOnChanges() {
    this.actualizarRangoRegistros();
  }
}

import { Pipe, PipeTransform } from '@angular/core';
import { TramiteByPago } from '../../core/models/pago';

@Pipe({
  name: 'pago',
})
export class PagoPipe implements PipeTransform {
  transform(
    lstTramiteByPago: TramiteByPago[],
    filterText: string | null,
    filterEstado: number | null
  ): { filteredData: TramiteByPago[]; count: number } {
    if (!lstTramiteByPago) return lstTramiteByPago;
    let lstFilter = lstTramiteByPago;

    if (filterText && filterText.trim().length > 0) {
      const filter = filterText.toLowerCase();
      lstFilter = lstFilter.filter(
        (data) => data.tipoTramite && data.tipoTramite.toLowerCase().includes(filter)
      );
    }

    if (filterEstado && !isNaN(filterEstado)) {
      lstFilter = lstFilter.filter(
        (data) => data.pago.estadoPago && data.pago.estadoPago.idEstadoPago === filterEstado
      );
    }

    return { filteredData: lstFilter, count: lstFilter.length };
  }
}

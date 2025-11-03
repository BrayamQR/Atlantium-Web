import { Pipe, PipeTransform } from '@angular/core';
import { TramiteCompleto } from '../../core/models/tramite';

@Pipe({
  name: 'tramite',
})
export class TramitePipe implements PipeTransform {
  transform(
    lstTramite: TramiteCompleto[],
    filterText: string | null,
    filterEtapa: number | null
  ): { filteredData: TramiteCompleto[]; count: number } {
    if (!lstTramite) return lstTramite;
    let lstFilter = lstTramite;

    if (filterText && filterText.trim().length > 0) {
      const filter = filterText.toLowerCase();
      lstFilter = lstFilter.filter(
        (data) => data.tipoTramite && data.tipoTramite.toLowerCase().includes(filter)
      );
    }

    if (filterEtapa && !isNaN(filterEtapa)) {
      lstFilter = lstFilter.filter((data) => data.etapa && data.etapa.idEtapa === filterEtapa);
    }

    return { filteredData: lstFilter, count: lstFilter.length };
  }
}

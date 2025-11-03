import { Pipe, PipeTransform } from '@angular/core';
import { PerfilCompleto } from '../../core/models/perfil';

@Pipe({
  name: 'perfil',
})
export class PerfilPipe implements PipeTransform {
  transform(
    lstPerfil: PerfilCompleto[],
    filterText: string | null
  ): { filteredData: PerfilCompleto[]; count: number } {
    if (!lstPerfil) return lstPerfil;
    let lstFilter = lstPerfil;

    if (filterText && filterText.trim().length > 0) {
      lstFilter = lstPerfil.filter((data) => {
        const filter = filterText.toLowerCase();
        return data.nomPerfil && data.nomPerfil.toLowerCase().includes(filter);
      });
    }
    return { filteredData: lstFilter, count: lstFilter.length };
  }
}

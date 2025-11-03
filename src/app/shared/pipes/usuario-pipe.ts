import { Pipe, PipeTransform } from '@angular/core';
import { UsuarioCompleto } from '../../core/models/usuario';

@Pipe({
  name: 'usuario',
})
export class UsuarioPipe implements PipeTransform {
  transform(
    lstUsuario: UsuarioCompleto[],
    filterText: string | null
  ): { filteredData: UsuarioCompleto[]; count: number } {
    if (!lstUsuario) return lstUsuario;
    let lstFitler = lstUsuario;

    if (filterText && filterText.trim().length > 0) {
      lstFitler = lstUsuario.filter((data) => {
        const filter = filterText.toLowerCase();
        if (data.idTipoPersona === 1 && data.personaNatural) {
          return data.personaNatural.nomPersona.toLowerCase().includes(filter);
        }
        if (data.idTipoPersona === 2 && data.personaJuridica) {
          return data.personaJuridica.razonSocial.toLowerCase().includes(filter);
        }
        return false;
      });
    }
    return { filteredData: lstFitler, count: lstFitler.length };
  }
}

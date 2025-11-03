import { Etapa } from './etapa';
import { UsuarioCompleto } from './usuario';

export interface Seguimiento {
  idSeguimiento: number;
  idTramite: number;
  fechaRegistro: Date;
  etapa: Etapa;
  usuario: UsuarioCompleto;
  vigenciaSeguimiento: boolean;
}

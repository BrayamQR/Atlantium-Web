import { Archivo } from './archivo';
import { UsuarioCompleto } from './usuario';

export interface Solicitud {
  idSolicitud: number;
  asuntoSolicitud: string;
  descSolicitud: string;
  fechaEmision: Date;
  idTramite: number;
  usuario: UsuarioCompleto;
  archivos?: Archivo[];
  vigenciaSolicitud: boolean;
}

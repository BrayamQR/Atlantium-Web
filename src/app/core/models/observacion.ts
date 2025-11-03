import { UsuarioCompleto } from './usuario';

export interface Observacion {
  idObservacion: number;
  descObservacion: string;
  idTramite?: number;
  idEstado?: number;
  usuario: UsuarioCompleto;
  fechaCreacion: Date;
  vigenciaObservacion: boolean;
}

export interface ObservacionNueva {
  idTramite: number;
  idUsuario: number;
  descObservacion: string;
  idEstado?: number;
}

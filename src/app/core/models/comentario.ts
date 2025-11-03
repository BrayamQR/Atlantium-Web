import { UsuarioCompleto } from './usuario';

export interface Comentario {
  idComentario: number;
  descComentario: string;
  idTramite?: number;
  usuario: UsuarioCompleto;
  fechaCreacion: Date;
  vigenciaComentario: boolean;
}

export interface ComentarioNuevo {
  idTramite: number;
  idUsuario: number;
  descComentario: string;
}

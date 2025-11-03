import { Archivo } from './archivo';
import { UsuarioCompleto } from './usuario';

export interface ChatCompleto {
  idChat: number;
  participante: Participante[];
  mensaje: Mensaje[];
  fechaCreacion: Date;
  vigenciaChat: boolean;
  escribiendo?: boolean;
  noLeidos?: number;
}

export interface Mensaje {
  idMensaje: number;
  idUsuario: number;
  idChat: number;
  mensaje: string;
  fechaHora: Date;
  estadoMensaje: boolean;
  archivo?: Archivo[];
  vigenciaMensaje: boolean;
}

export interface Participante {
  idParticipante: number;
  usuario: UsuarioCompleto;
  vigenciaParticipante: boolean;
  online?: boolean;
}

import { UsuarioCompleto } from './usuario';

export interface EncagadoBase {
  idTramite?: number;
}

export interface EncargadoNuevo extends EncagadoBase {
  idUsuario: number;
}

export interface Encargado extends EncagadoBase {
  idEncargado: number;
  usuario: UsuarioCompleto;
  fechaCreacion: Date;
  vigenciaEncargado: boolean;
}

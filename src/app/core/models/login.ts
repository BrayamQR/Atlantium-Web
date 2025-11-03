import { UsuarioCompleto } from './usuario';

export interface Login {
  message: string;
  user: {
    token: string;
    usuario: UsuarioCompleto;
  };
}

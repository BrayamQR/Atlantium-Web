import { PerfilCompleto } from './perfil';
import { PersonaJuridica, PersonaNatural } from './tipopersona';

export interface UsuarioBasico {
  idTipoPersona?: number;
  emailUsuario: string;
}

export interface UsuarioNuevoPN extends UsuarioBasico {
  passwordUsuario: string;
  idPerfil: number;
  docIdentidad: string;
  rucPersonaNatural?: string;
  nomPersona: string;
  apePersona: string;
  fechaNacimiento: Date;
  telPersona?: string;
  celPersona: string;
  dirPersona: string;
  idDistrito: number;
  cipProfesional?: string;
  espeProfesional?: string;
  portafolio?: File[];
}

export interface UsuarioNuevoPJ extends UsuarioBasico {
  passwordUsuario: string;
  idPerfil: number;
  rucPersonaJuridica: string;
  razonSocial: string;
  nomComercio?: string;
  idTipoSociedad: Number;
  telContacto?: string;
  dirLegal: string;
  idDistrito: number;
  webEmpresarial?: string;
  docIdentidad: string;
  nomRepresentante: string;
  apeRepresentante: string;
  celContacto?: string;
  emailRepresentante?: string;
  cargoRepresentante: string;
}

export interface UsuarioNuevo extends UsuarioBasico {
  passwordUsuario: string;
  idPerfil?: number;
}

export interface UsuarioCompleto extends UsuarioBasico {
  idUsuario: number;
  fechaCreacion: Date;
  estadoUsuario: boolean;
  googleId?: string | null;
  emailVerificado: boolean;
  codigoRecuperacion?: string | null;
  tiempoExpira?: Date | null;
  vigenciaUsuario: boolean;
  perfil?: PerfilCompleto | null;
  personaNatural?: PersonaNatural | null;
  personaJuridica?: PersonaJuridica | null;
}

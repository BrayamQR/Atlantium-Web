import { Archivo } from './archivo';
import { Distrito } from './ubigeo';

export interface PersonaJuridica {
  idPersonaJuridica: number;
  rucPersonaJuridica: string;
  razonSocial: string;
  nomComercio?: string;
  tipoSociedad?: TipoSociedad | null;
  telContacto?: string;
  dirLegal: string;
  distrito: Distrito;
  webEmpresarial?: string;
  vigenciaPersonaJuridica: boolean;
  idUsuario: number;
  representanteLegal: RepresentanteLegal | null;
}

export interface PersonaNatural {
  idPersonaNatural: number;
  docIdentidad: string;
  rucPersonaNatural?: string;
  nomPersona: string;
  apePersona: string;
  fechaNacimiento: Date;
  telPersona?: string;
  celPersona: string;
  dirPersona: string;
  distrito: Distrito;
  cipProfesional?: string;
  espeProfesional?: string;
  vigenciaPerNatural: boolean;
  idUsuario: number;
  archivo?: Archivo | null;
}
export interface RepresentanteLegal {
  idRepresentante: number;
  docIdentidad: string;
  nomRepresentante: string;
  apeRepresentante: string;
  celContacto: string;
  emailRepresentante: string;
  cargoRepresentante: string;
  idPersonaJuridica: number;
  vigenciaPersonaJuridica: boolean;
}

export interface TipoSociedad {
  idTipoSociedad: number;
  codTipoSociedad: string;
  descTipoSociedad: string;
  vigenciaTipoSociedad: boolean;
}

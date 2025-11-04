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

export interface PersonaJuridicaNuevo {
  rucPersonaJuridica?: string;
  razonSocial?: string;
  nomComercio?: string;
  idTipoSociedad?: number;
  telContacto?: string;
  dirLegal?: string;
  idDistrito?: number;
  webEmpresarial?: string;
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

export interface PersonaNaturalNuevo {
  docIdentidad?: string;
  rucPersonaNatural?: string;
  nomPersona?: string;
  apePersona?: string;
  fechaNacimiento?: Date;
  telPersona?: string;
  celPersona?: string;
  dirPersona?: string;
  idDistrito?: number;
  cipProfesional?: string;
  espeProfesional?: string;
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

export interface RepresentanteLegalNuevo {
  docIdentidad: string;
  nomRepresentante: string;
  apeRepresentante: string;
  celContacto: string;
  emailRepresentante: string;
  cargoRepresentante: string;
}

export interface TipoSociedad {
  idTipoSociedad: number;
  codTipoSociedad: string;
  descTipoSociedad: string;
  vigenciaTipoSociedad: boolean;
}

export interface PerfilBasico {
  nomPerfil: string;
  descPerfil: string;
}
export interface PerfilCompleto extends PerfilBasico {
  idPerfil: number;
  fechaCreacion: number;
  estadoPerfil: boolean;
  vigenciaPerfil: boolean;
}

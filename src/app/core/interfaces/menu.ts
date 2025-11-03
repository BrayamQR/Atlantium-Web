export interface Menu {
  idMenu: number;
  tituloMenu: string;
  pathMenu: string;
  ordenMenu: number;
  idMenuPadre: number;
  iconDefMenu: string | null;
  iconActMenu: string | null;
  vigenciaMenu: boolean;
  children: Menu[] | null;
}

export interface Permiso {
  idPerfil: number;
  idMenu: number;
  activarPermiso: boolean;
}

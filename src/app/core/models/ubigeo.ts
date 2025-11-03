export interface Distrito {
  idDistrito: number;
  descDistrito: string;
  provincia: Provincia;
}

export interface Provincia {
  idProvincia: number;
  descProvincia: string;
  departamento: Departamento;
}

export interface Departamento {
  idDepartamento: number;
  descDepartamento: string;
}

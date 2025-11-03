export interface Archivo {
  idArchivo: number;
  nombreArchivo: string;
  rutaArchivo: string;
  idTramite?: number | null;
  idSolicitud?: number | null;
  idPersonaNatural?: number | null;
  vigenciaArchivo: boolean;
}

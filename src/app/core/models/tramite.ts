import { Archivo } from './archivo';
import { Comentario } from './comentario';
import { Encargado } from './encargado';
import { Etapa } from './etapa';
import { Observacion } from './observacion';
import { Pago } from './pago';
import { Seguimiento } from './seguimiento';
import { Solicitud } from './solicitud';
import { UsuarioCompleto } from './usuario';

export interface TramiteBasico {
  tipoTramite?: string;
  descTramite?: string;
}

export interface TramiteNuevo extends TramiteBasico {
  archivo?: File[];
  idUsuario?: number;
  idEtapa?: number;
}

export interface TramiteCompleto extends TramiteBasico {
  idTramite: number;
  fechaEmision: Date;
  fechaLimite: Date;
  fechaModificacion?: Date;
  usuario: UsuarioCompleto;
  archivos?: Archivo[];
  etapa: Etapa;
  encargado?: Encargado[];
  comentario?: Comentario[];
  observacion?: Observacion[];
  pago?: Pago;
  solicitud?: Solicitud[];
  seguimiento?: Seguimiento[];
  vigenciaTramite: boolean;
}

export interface Historial {
  tipoEvento: string;
  descripcion: string;
  fecha: Date;
  usuario: string;
}

import { Etapa } from './etapa';
import { UsuarioCompleto } from './usuario';

export interface Pago {
  idPago: number;
  idTramite: number;
  idUsuario: number;
  estadoPago: EstadoPago;
  montoPago: number;
  descPago?: string;
  fechaCreacion: Date;
  fechaPago?: Date;
  mpPaymentId?: string;
  mpStatus?: string;
  mpPaymentMethod?: string;
  mpRawResponse?: string;
  vigenciaPago: boolean;
}

export interface PagoNuevo {
  idTramite: number;
  idUsuario: number;
  montoPago: number;
  descPago?: string;
}

export interface EstadoPago {
  idEstadoPago: number;
  nomEstadoPago: string;
  descEstadoPago: string;
}

export interface TramiteByPago {
  idTramite: number;
  tipoTramite: string;
  descTramite: string;
  fechaEmision: Date;
  fechaLimite: Date;
  usuario: UsuarioCompleto;
  etapa: Etapa;
  pago: Pago;
  vigenciaTramite: boolean;
}

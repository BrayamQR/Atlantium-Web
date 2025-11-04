import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Historial, TramiteCompleto, TramiteNuevo } from '../../models/tramite';
import { Observable } from 'rxjs';
import { EncargadoNuevo } from '../../models/encargado';
import { ComentarioNuevo } from '../../models/comentario';
import { ObservacionNueva } from '../../models/observacion';
import { Pago, PagoNuevo } from '../../models/pago';

@Injectable({
  providedIn: 'root',
})
export class TramiteService {
  private apiUrl = `${environment.apiUrl}/process`;
  private http = inject(HttpClient);

  list(id: number) {
    return this.http.get<TramiteCompleto[]>(`${this.apiUrl}/${id}`);
  }

  listByEncargado(id: number) {
    return this.http.get<TramiteCompleto[]>(`${this.apiUrl}/${id}/professional`);
  }

  register(formData: FormData): Observable<TramiteNuevo> {
    return this.http.post<TramiteNuevo>(`${this.apiUrl}/`, formData);
  }

  get(id: number) {
    return this.http.get<TramiteCompleto>(`${this.apiUrl}/${id}/info`);
  }
  update(id: number, data: TramiteNuevo): Observable<TramiteCompleto> {
    return this.http.put<TramiteCompleto>(`${this.apiUrl}/${id}`, data);
  }

  insertEncargado(encargado: EncargadoNuevo[]): Observable<any> {
    return this.http.post(`${environment.apiUrl}/incharge`, encargado);
  }

  insertComentario(comentario: ComentarioNuevo): Observable<any> {
    return this.http.post(`${environment.apiUrl}/coment`, comentario);
  }

  insertObservacion(observacion: ObservacionNueva): Observable<any> {
    return this.http.post(`${environment.apiUrl}/obs`, observacion);
  }

  registerPago(pago: PagoNuevo): Observable<Pago> {
    return this.http.post<Pago>(`${environment.apiUrl}/pay/`, pago);
  }
  updatePago(id: number, pago: PagoNuevo): Observable<Pago> {
    return this.http.put<Pago>(`${environment.apiUrl}/pay/${id}`, pago);
  }

  registrarSolicitud(formData: FormData): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/request/`, formData);
  }

  historialCambios(id: number) {
    return this.http.get<Historial[]>(`${this.apiUrl}/${id}/history`);
  }

  delete(id: number) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}

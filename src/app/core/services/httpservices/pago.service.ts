import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { TramiteByPago } from '../../models/pago';

@Injectable({
  providedIn: 'root',
})
export class PagoService {
  private apiUrl = `${environment.apiUrl}/pay`;
  private http = inject(HttpClient);

  listPagosByUsuario(id: number) {
    return this.http.get<TramiteByPago[]>(`${this.apiUrl}/${id}/paybyuser`);
  }

  get(id: number) {
    return this.http.get<TramiteByPago>(`${this.apiUrl}/${id}`);
  }

  creaPreferencia(body: { monto: number; descripcion: string; idPago: number }) {
    return this.http.post(`${this.apiUrl}/crear-preferencia`, body);
  }
}

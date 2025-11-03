import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { SunatDNI, SunatRUC } from '../../interfaces/exteral-apis';

@Injectable({
  providedIn: 'root',
})
export class ExternalApisService {
  private apiUrl = `${environment.apiUrl}/external`;
  private http = inject(HttpClient);

  consultaRUC(ruc: string) {
    return this.http.get<SunatRUC>(`${this.apiUrl}/${ruc}/consulta-ruc`);
  }

  consultaDNI(dni: string) {
    return this.http.get<SunatDNI>(`${this.apiUrl}/${dni}/consulta-dni`);
  }
}

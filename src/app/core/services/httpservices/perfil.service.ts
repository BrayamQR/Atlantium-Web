import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { PerfilBasico, PerfilCompleto } from '../../models/perfil';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class PerfilService {
  private apiUrl = `${environment.apiUrl}/profile`;
  private http = inject(HttpClient);

  list() {
    return this.http.get<PerfilCompleto[]>(`${this.apiUrl}/`);
  }

  get(id: number) {
    return this.http.get<PerfilCompleto>(`${this.apiUrl}/${id}`);
  }

  register(data: PerfilBasico): Observable<PerfilCompleto> {
    return this.http.post<PerfilCompleto>(`${this.apiUrl}/`, data);
  }
  update(id: number, data: PerfilBasico): Observable<PerfilCompleto> {
    return this.http.put<PerfilCompleto>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  toggleState(id: number): Observable<PerfilCompleto> {
    return this.http.patch<PerfilCompleto>(`${this.apiUrl}/${id}/toggle`, {});
  }
}

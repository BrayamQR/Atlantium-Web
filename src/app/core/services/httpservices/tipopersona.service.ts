import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import {
  PersonaJuridica,
  PersonaJuridicaNuevo,
  PersonaNatural,
  PersonaNaturalNuevo,
  RepresentanteLegal,
  RepresentanteLegalNuevo,
} from '../../models/tipopersona';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class TipopersonaService {
  private apiUrl = `${environment.apiUrl}/typeperson`;
  private http = inject(HttpClient);

  getPN(id: number) {
    return this.http.get<PersonaNatural>(`${this.apiUrl}/${id}/personPN`);
  }

  getPJ(id: number) {
    return this.http.get<PersonaJuridica>(`${this.apiUrl}/${id}/personPJ`);
  }

  getRL(id: number) {
    return this.http.get<RepresentanteLegal>(`${this.apiUrl}/${id}/personRL`);
  }

  updatePN(id: number, data: PersonaNaturalNuevo): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}/personPN`, data);
  }

  updatePJ(id: number, data: PersonaJuridicaNuevo): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}/personPJ`, data);
  }

  updateRL(id: number, data: RepresentanteLegalNuevo): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}/personRL`, data);
  }
}

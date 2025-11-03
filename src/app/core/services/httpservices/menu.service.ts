import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { Menu, Permiso } from '../../interfaces/menu';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MenuService {
  private apiUrl = `${environment.apiUrl}/menu`;
  private http = inject(HttpClient);

  listMenu(id: number) {
    return this.http.get<Menu[]>(`${this.apiUrl}/${id}`);
  }

  listAll() {
    return this.http.get<Menu[]>(`${this.apiUrl}/`);
  }

  upsertPermissions(permisos: Permiso[]): Observable<any> {
    return this.http.post(`${environment.apiUrl}/permissions`, permisos);
  }
}

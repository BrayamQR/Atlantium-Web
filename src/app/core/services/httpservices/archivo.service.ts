import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable, of } from 'rxjs';
import { Archivo } from '../../models/archivo';

@Injectable({
  providedIn: 'root',
})
export class ArchivoService {
  private apiUrl = `${environment.apiUrl}/file`;
  private http = inject(HttpClient);

  getByProcess(id: number): Observable<Archivo[]> {
    return this.http.get<Archivo[]>(`${this.apiUrl}/${id}`).pipe(
      map((response) => response || []),
      catchError((err) => {
        console.error(`Error obteniendo archivos del proceso ${id}:`, err);
        return of([]);
      })
    );
  }

  getArchivoUrl(rutaArchivo: string): string {
    return `${environment.uploadsUrl}${rutaArchivo}`;
  }

  delete(id: number) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  createPortafolio(formData: FormData) {
    return this.http.post(`${this.apiUrl}/profile`, formData);
  }
}

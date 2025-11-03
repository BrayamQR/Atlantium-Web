import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { ChatCompleto, Mensaje } from '../../models/chat';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private apiUrl = `${environment.apiUrl}/chat`;
  private http = inject(HttpClient);

  list(id: number) {
    return this.http.get<ChatCompleto[]>(`${this.apiUrl}/${id}/user`);
  }
  get(id: number) {
    return this.http.get<ChatCompleto>(`${this.apiUrl}/${id}`);
  }

  getByParticipantes(idEmisor: number, idReceptor: number) {
    return this.http.get<ChatCompleto>(`${this.apiUrl}/inter-user/${idEmisor}/${idReceptor}`);
  }

  sendMessage(formData: FormData): Observable<ChatCompleto> {
    return this.http.post<ChatCompleto>(`${this.apiUrl}/`, formData);
  }

  getMensajesNoLeidosPorChat(
    idChat: number,
    idUsuario: number
  ): Observable<{ idChat: number; idUsuario: number; noLeidos: number }> {
    return this.http.get<{ idChat: number; idUsuario: number; noLeidos: number }>(
      `${this.apiUrl}/${idChat}/${idUsuario}/no-leidos`
    );
  }

  getTotalMensajesNoLeidos(idUsuario: number): Observable<{ idUsuario: number; noLeidos: number }> {
    return this.http.get<{ idUsuario: number; noLeidos: number }>(
      `${this.apiUrl}/${idUsuario}/no-leidos`
    );
  }

  marcarMensajesComoLeidos(idChat: number, idUsuario: number): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.apiUrl}/marcar-leidos`, {
      idChat,
      idUsuario,
    });
  }
}

import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../../../environments/environment';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SocketService {
  private socket!: Socket;

  private onlineUsersSubject = new BehaviorSubject<{ [id: number]: boolean }>({});
  onlineUsers$ = this.onlineUsersSubject.asObservable();

  connect() {
    this.socket = io(environment.url);

    this.socket.on('connect', () => {
      const storedId = Number(localStorage.getItem('idUsuario'));
      if (storedId) {
        this.registerUser(storedId);
      }
    });

    this.socket.on('usuario_conectado', (data: { idUsuario: number; online: boolean }) => {
      const current = { ...this.onlineUsersSubject.value };
      current[data.idUsuario] = data.online;
      this.onlineUsersSubject.next(current);
    });

    this.socket.on('usuarios_online_actuales', (data: { idUsuario: number; online: boolean }[]) => {
      const estado: { [id: number]: boolean } = {};
      data.forEach((u) => (estado[u.idUsuario] = u.online));
      this.onlineUsersSubject.next(estado);
    });
  }

  disconnect() {
    if (this.socket) this.socket.disconnect();
  }

  on(event: string, callback: (data: any) => void) {
    if (this.socket) this.socket.on(event, callback);
  }

  emit(event: string, data: any) {
    if (this.socket) this.socket.emit(event, data);
  }

  registerUser(idUsuario: number) {
    this.emit('register_user', { idUsuario });
  }
}

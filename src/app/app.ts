import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SocketService } from './core/services/genericservices/socket.service';
import { UsuarioService } from './core/services/httpservices/usuario.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('atlantium-web');
  private socketService = inject(SocketService);
  private usuarioService = inject(UsuarioService);

  ngOnInit(): void {
    const idUsuario = this.usuarioService.getIdUsuario();
    if (!idUsuario) return;

    localStorage.setItem('idUsuario', idUsuario.toString());
    this.socketService.connect();
    this.socketService.registerUser(idUsuario);

    this.socketService.onlineUsers$.subscribe((online) => {});
  }
}

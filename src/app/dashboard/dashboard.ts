import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { Header } from '../shared/globalcomponents/header/header';
import { Sidebar } from '../shared/globalcomponents/sidebar/sidebar';
import { RouterModule } from '@angular/router';
import { SocketService } from '../core/services/genericservices/socket.service';
import { UsuarioService } from '../core/services/httpservices/usuario.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  imports: [Header, Sidebar, RouterModule, CommonModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
})
export default class Dashboard {
  private socketService = inject(SocketService);
  private usuarioService = inject(UsuarioService);
  private cdr = inject(ChangeDetectorRef);

  animate = false;

  ngOnInit(): void {
    this.socketService.connect();

    const idUsuario = this.usuarioService.getIdUsuario();
    if (idUsuario) {
      this.socketService.registerUser(idUsuario);
    }
  }
  ngAfterViewInit() {
    this.triggerAnimation();
  }

  triggerAnimation() {
    this.animate = false;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.animate = true;
      this.cdr.detectChanges();
    }, 0);
  }
}

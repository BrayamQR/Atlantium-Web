import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SocketService } from '../../core/services/genericservices/socket.service';
import { GenericListService } from '../../core/services/genericservices/generic-list.service';
import { UsuarioService } from '../../core/services/httpservices/usuario.service';
import { loadDynamicRoutesManual, routes } from '../../app.routes';
import { environment } from '../../../environments/environment';
import { firstValueFrom } from 'rxjs';
import { AlertService } from '../../core/services/genericservices/alert.service';

@Component({
  selector: 'app-auth-callback',
  imports: [],
  templateUrl: './auth-callback.html',
  styleUrl: './auth-callback.css',
})
export default class AuthCallback implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private socketService = inject(SocketService);
  private genericListService = inject(GenericListService);
  private usuarioService = inject(UsuarioService);
  private alertServices = inject(AlertService);

  async ngOnInit(): Promise<void> {
    const token = this.route.snapshot.queryParamMap.get('token');
    const idUsuario = this.route.snapshot.queryParamMap.get('idUsuario');

    if (!token || !idUsuario) {
      this.router.navigate(['/login']);
      return;
    }

    try {
      const usuario = await firstValueFrom(this.usuarioService.get(Number(idUsuario)));

      if (!usuario.idTipoPersona || usuario.idTipoPersona === 0) {
        const usuarioParam = encodeURIComponent(JSON.stringify(usuario));
        this.router.navigate(['/register'], {
          queryParams: { user: usuarioParam, token },
        });
      } else {
        const user = {
          token,
          usuario: usuario,
        };

        localStorage.setItem(environment.tokenKey, JSON.stringify(user));

        this.alertServices.success('¡Hola!', '¡Bienvenido al sistema!');
        await loadDynamicRoutesManual(this.genericListService, this.usuarioService);
        this.router.resetConfig(routes);
        if (usuario.idUsuario) {
          this.socketService.connect();
          this.socketService.registerUser(usuario.idUsuario);
        }
        this.router.navigate(['/dashboard']);
      }
    } catch (error) {
      console.error('Error al obtener usuario desde Id:', error);
    }
  }
}

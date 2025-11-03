import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { UsuarioService } from '../httpservices/usuario.service';
import { GenericListService } from './generic-list.service';
import { AlertService } from './alert.service';
import { SocketService } from './socket.service';
import { environment } from '../../../../environments/environment';
import { loadDynamicRoutesManual, routes } from '../../../app.routes';
import { firstValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private router = inject(Router);
  private usuarioService = inject(UsuarioService);
  private genericListService = inject(GenericListService);
  private alertServices = inject(AlertService);
  private socketService = inject(SocketService);
  private http = inject(HttpClient);

  // 🔍 Verifica si el token ha expirado
  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const now = Math.floor(Date.now() / 1000);
      return payload.exp && payload.exp < now;
    } catch {
      return true;
    }
  }

  // 🔐 Devuelve el usuario almacenado si el token es válido
  getStoredUser(): any | null {
    const storedUser =
      localStorage.getItem(environment.tokenKey) || sessionStorage.getItem(environment.tokenKey);

    if (!storedUser) return null;

    try {
      const userData = JSON.parse(storedUser);
      const token = userData.token;

      if (!token || this.isTokenExpired(token)) {
        this.clearSession();
        return null;
      }

      return userData;
    } catch {
      this.clearSession();
      return null;
    }
  }

  // 💾 Limpia la sesión del usuario
  clearSession() {
    localStorage.removeItem(environment.tokenKey);
    sessionStorage.removeItem(environment.tokenKey);
  }

  // 🚪 Cierra sesión completamente
  logout() {
    this.clearSession();
    this.socketService.disconnect();
    this.router.navigate(['/login']);
  }

  // ✅ Verifica si el usuario está autenticado
  isAuthenticated(): boolean {
    return !!this.getStoredUser();
  }

  // 🔑 Devuelve el token actual (si existe)
  getToken(): string | null {
    const user = this.getStoredUser();
    return user?.token || null;
  }

  // 🔌 Reconecta el socket si el usuario sigue autenticado
  reconnectSocketIfAuthenticated() {
    const user = this.getStoredUser();
    if (user?.usuario?.idUsuario) {
      this.socketService.connect();
      this.socketService.registerUser(user.usuario.idUsuario);
    }
  }

  async login(usuario: string, password: string, rememberMe: boolean): Promise<void> {
    try {
      const res: any = await firstValueFrom(this.usuarioService.login(usuario, password));

      if (rememberMe) {
        localStorage.setItem(environment.tokenKey, JSON.stringify(res.user));
      } else {
        sessionStorage.setItem(environment.tokenKey, JSON.stringify(res.user));
      }

      this.alertServices.success('¡Hola!', res.message);

      await loadDynamicRoutesManual(this.genericListService, this.usuarioService);
      this.router.resetConfig(routes);

      const idUsuario = res.user.usuario.idUsuario;
      if (idUsuario) {
        this.socketService.connect();
        this.socketService.registerUser(idUsuario);
      }
      this.router.navigate(['/dashboard']);
    } catch (err: any) {
      this.alertServices.error('Error', err.error?.message || 'No se pudo iniciar sesión');
    }
  }

  loginWithGoogle(): void {
    window.location.href = `${environment.apiUrl}/auth/google`;
  }

  async handleGoogleCallback(): Promise<void> {
    this.router.navigate(['/auth/google/callback']);
  }
}

import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Login } from '../../models/login';
import { UsuarioCompleto, UsuarioNuevo } from '../../models/usuario';

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {
  private apiUrl = `${environment.apiUrl}/user`;
  private http = inject(HttpClient);

  login(emailUsuario: string, passwordUsuario: string): Observable<Login> {
    return this.http.post<Login>(`${this.apiUrl}/login`, {
      emailUsuario,
      passwordUsuario,
    });
  }

  get(id: number) {
    return this.http.get<UsuarioCompleto>(`${this.apiUrl}/${id}`);
  }

  verficationCode(email: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/verification-code`, { email });
  }

  validarUsuario(email: string, codigo: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/validate-user`, { email, codigo });
  }

  cambiarPassword(email: string, nuevopassword: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/restore-password`, { email, nuevopassword });
  }

  crearUsuario(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/`, formData);
  }
  update(
    id: number,
    emailUsuario?: string,
    passwordUsuario?: string,
    passwordActual?: string
  ): Observable<any> {
    const body: any = {};
    if (emailUsuario) body.emailUsuario = emailUsuario.trim();
    if (passwordUsuario) body.passwordUsuario = passwordUsuario.trim();
    if (passwordActual) body.passwordActual = passwordActual.trim();
    return this.http.put<any>(`${this.apiUrl}/${id}`, body);
  }

  actualizarUsuarioGoogle(id: number, formData: FormData): Observable<UsuarioCompleto> {
    return this.http.put<UsuarioCompleto>(`${this.apiUrl}/${id}/update-usergoogle`, formData);
  }

  getToken(): string | null {
    const storage =
      localStorage.getItem(environment.tokenKey) || sessionStorage.getItem(environment.tokenKey);
    if (!storage) return null;
    try {
      const parsed = JSON.parse(storage);
      return parsed.token as string;
    } catch (error) {
      return null;
    }
  }

  getUsuario(): UsuarioCompleto | null {
    const storage =
      localStorage.getItem(environment.tokenKey) || sessionStorage.getItem(environment.tokenKey);
    if (!storage) return null;

    try {
      const parsed = JSON.parse(storage);
      return parsed.usuario as UsuarioCompleto;
    } catch (error) {
      return null;
    }
  }
  getNombreUsuario(): string | null {
    const usuario = this.getUsuario();
    if (!usuario) return null;

    if (usuario.idTipoPersona === 1 && usuario.personaNatural) {
      return usuario.personaNatural.nomPersona;
    }

    if (usuario.idTipoPersona === 2 && usuario.personaJuridica) {
      return usuario.personaJuridica.razonSocial;
    }

    return null;
  }

  getApellido(): string | null {
    const usuario = this.getUsuario();
    if (!usuario) return null;

    if (usuario.idTipoPersona === 1 && usuario.personaNatural) {
      return usuario.personaNatural.apePersona;
    }

    return null;
  }

  getNombrePerfil(): string | null {
    const usuario = this.getUsuario();
    return usuario && usuario.perfil ? usuario.perfil.nomPerfil : null;
  }
  getIdUsuario(): number | null {
    const usuario = this.getUsuario();
    return usuario && usuario.idUsuario ? usuario.idUsuario : null;
  }

  getPerfilId(): number | null {
    const usuario = this.getUsuario();
    return usuario && usuario.perfil ? usuario.perfil.idPerfil : null;
  }
  list() {
    return this.http.get<UsuarioCompleto[]>(`${this.apiUrl}/`);
  }
  usuariosByPerfil(id: number) {
    return this.http.get<UsuarioCompleto[]>(`${this.apiUrl}/${id}/usubyperfil`);
  }

  delete(id: number) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
  toggleState(id: number): Observable<UsuarioCompleto> {
    return this.http.patch<UsuarioCompleto>(`${this.apiUrl}/${id}/toggle`, {});
  }

  restorePassword(id: number): Observable<UsuarioCompleto> {
    return this.http.put<UsuarioCompleto>(`${this.apiUrl}/${id}/restore`, {});
  }

  sendVerificationCode(email: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/verification-code`, { email });
  }
}

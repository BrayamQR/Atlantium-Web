import { inject, Injectable } from '@angular/core';
import { MenuService } from '../httpservices/menu.service';
import { SelectOptions } from '../../interfaces/select-options';
import { firstValueFrom, map, Observable } from 'rxjs';
import { routes } from '../../../app.routes';
import { Route } from '@angular/router';
import { Menu } from '../../interfaces/menu';
import { PerfilCompleto } from '../../models/perfil';
import { PerfilService } from '../httpservices/perfil.service';
import { environment } from '../../../../environments/environment';
import { TipoSociedad } from '../../models/tipopersona';
import { HttpClient } from '@angular/common/http';
import { Distrito } from '../../models/ubigeo';
import { Etapa } from '../../models/etapa';
import { EstadoPago } from '../../models/pago';

@Injectable({
  providedIn: 'root',
})
export class GenericListService {
  private apiUrl = `${environment.apiUrl}/genericlist`;
  private menuService = inject(MenuService);
  private perfilService = inject(PerfilService);
  private http = inject(HttpClient);

  private TipoPersona: SelectOptions[] = [
    { value: 1, label: 'Persona natural' },
    { value: 2, label: 'Persona jurídica' },
  ];

  private TipoDocumento: SelectOptions[] = [
    {
      value: 1,
      label: 'D.N.I.',
    },
    {
      value: 2,
      label: 'Carné de Extranjería',
    },
    {
      value: 3,
      label: 'R.U.C.',
    },
    {
      value: 4,
      label: 'Pasaporte',
    },
  ];

  getTipoCliente() {
    return this.TipoPersona;
  }
  getTipoDocumento() {
    return this.TipoDocumento;
  }

  private listPerfil(): Observable<PerfilCompleto[]> {
    return this.perfilService.list();
  }

  private listTipoSociedad(): Observable<TipoSociedad[]> {
    return this.http.get<TipoSociedad[]>(`${this.apiUrl}/tipsoc`);
  }

  private listUbigeo(): Observable<Distrito[]> {
    return this.http.get<Distrito[]>(`${this.apiUrl}/ubig`);
  }
  private listEtapa(): Observable<Etapa[]> {
    return this.http.get<Etapa[]>(`${this.apiUrl}/etapa`);
  }

  private listEstados(): Observable<EstadoPago[]> {
    return this.http.get<EstadoPago[]>(`${environment.apiUrl}/pay/statespay`);
  }

  getMenu(id: number): Observable<Menu[]> {
    return this.menuService.listMenu(id).pipe(
      map((menus) => {
        return menus.map((menu) => {
          if (menu.children) {
            menu.children = menu.children.map((child) => {
              return child;
            });
          } else {
            menu.children = [];
          }
          return menu;
        });
      })
    );
  }

  getCleanedChildRoutes(): Route[] {
    return routes
      .filter((r) => r.path === 'dashboard')
      .map((route) => route.children ?? [])
      .flat()
      .filter((route) => route && route.path)
      .filter((route) => !route.path?.includes(':'));
  }

  async getPerfil(): Promise<SelectOptions[]> {
    return await firstValueFrom(
      this.listPerfil().pipe(
        map((perfiles) =>
          perfiles.map((perfil) => ({
            value: perfil.idPerfil,
            label: perfil.nomPerfil,
          }))
        )
      )
    );
  }

  async getTipoSociedad(): Promise<SelectOptions[]> {
    return await firstValueFrom(
      this.listTipoSociedad().pipe(
        map((tipos) =>
          tipos.map((tipo) => ({
            value: tipo.idTipoSociedad,
            label: tipo.codTipoSociedad,
          }))
        )
      )
    );
  }

  async getUbigeo(): Promise<SelectOptions[]> {
    return await firstValueFrom(
      this.listUbigeo().pipe(
        map((ubigeos) =>
          ubigeos.map((ubigeo) => ({
            value: ubigeo.idDistrito,
            label:
              ubigeo.descDistrito +
              ' - ' +
              ubigeo.provincia.descProvincia +
              ' - ' +
              ubigeo.provincia.departamento.descDepartamento,
          }))
        )
      )
    );
  }

  async getEtapa(): Promise<SelectOptions[]> {
    return await firstValueFrom(
      this.listEtapa().pipe(
        map((etapas) =>
          etapas.map((etapa) => ({
            value: etapa.idEtapa,
            label: etapa.descEtapa,
          }))
        )
      )
    );
  }

  async getEstado(): Promise<SelectOptions[]> {
    return await firstValueFrom(
      this.listEstados().pipe(
        map((estados) =>
          estados.map((estado) => ({
            value: estado.idEstadoPago,
            label: estado.nomEstadoPago,
          }))
        )
      )
    );
  }

  async getEtapas(): Promise<Etapa[]> {
    return await firstValueFrom(this.listEtapa());
  }
}

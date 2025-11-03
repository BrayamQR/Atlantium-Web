import { Routes } from '@angular/router';
import { extendRouteMap, routeMap } from './core/routes/route-map';
import { authGuard } from './core/guards/auth.guard';
import { Menu } from './core/interfaces/menu';
import { catchError, firstValueFrom, of } from 'rxjs';
import { UsuarioService } from './core/services/httpservices/usuario.service';
import { GenericListService } from './core/services/genericservices/generic-list.service';
import { loginGuard } from './core/guards/login.guard';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Iniciar sesión',
    loadComponent: routeMap.login,
    canActivate: [loginGuard],
  },
  {
    path: 'register',
    title: 'Registrar usuario',
    loadComponent: routeMap.register,
    canActivate: [loginGuard],
  },
  {
    path: 'recover',
    title: 'Validar correo electrónico',
    loadComponent: routeMap.recover,
    canActivate: [loginGuard],
  },
  {
    path: 'verify-code',
    title: 'Verificar código',
    loadComponent: routeMap.verifycode,
    canActivate: [loginGuard],
  },
  {
    path: 'reset-password',
    title: 'Restaurar contraseña',
    loadComponent: routeMap.resetpassword,
    canActivate: [loginGuard],
  },
  {
    path: 'auth/google/callback',
    loadComponent: routeMap.authcallback,
  },
  {
    path: 'pago-exitoso',
    loadComponent: routeMap.pagoexitoso,
  },
  {
    path: 'pago-fallido',
    loadComponent: routeMap.pagofallido,
  },
  {
    path: 'pago-pendiente',
    loadComponent: routeMap.pagopendiente,
  },
  {
    path: 'dashboard',
    loadComponent: routeMap.dashboard,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: '/dashboard',
    pathMatch: 'full',
  },
];

export function mapMenuToRoutes(menu: Menu[]): Routes {
  const rm = routeMap as Record<string, () => Promise<any>>;

  return menu.map((item) => {
    const route: any = {
      path: item.pathMenu,
      title: item.tituloMenu,
      loadComponent: rm[item.pathMenu] || (() => Promise.resolve(undefined)),
      data: {
        iconDefault: item.iconDefMenu,
        iconActive: item.iconActMenu,
      },
      children: item.children ? mapMenuToRoutes(item.children) : [],
    };
    return route;
  });
}

export async function loadDynamicRoutesManual(
  genericListService: GenericListService,
  usuarioService: UsuarioService
) {
  let idPerfil = usuarioService.getPerfilId();
  if (!idPerfil) {
    idPerfil = 0;
  }

  const menu = await firstValueFrom(
    genericListService.getMenu(idPerfil).pipe(
      catchError((err) => {
        console.error('Error al cargar el menú dinámico:', err);
        return of([]);
      })
    )
  );
  if (menu) {
    extendRouteMap(menu);

    const dynamicRoutes = mapMenuToRoutes(menu);
    const dashboardRoute = routes.find((r) => r.path === 'dashboard');
    if (dashboardRoute) {
      dashboardRoute.children = dashboardRoute.children?.filter((child) => child.redirectTo) || [];

      dashboardRoute.children.push(...dynamicRoutes);
    }
  }
}

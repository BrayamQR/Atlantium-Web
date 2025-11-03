import {
  APP_INITIALIZER,
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';

import { loadDynamicRoutesManual, routes } from './app.routes';
import { provideHttpClient } from '@angular/common/http';
import { provideSweetAlert2 } from '@sweetalert2/ngx-sweetalert2';
import { UsuarioService } from './core/services/httpservices/usuario.service';
import { GenericListService } from './core/services/genericservices/generic-list.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideHttpClient(),
    provideSweetAlert2(),
    {
      provide: APP_INITIALIZER,
      useFactory: (genericList: GenericListService, usuarioService: UsuarioService) => {
        return () => loadDynamicRoutesManual(genericList, usuarioService);
      },
      deps: [GenericListService, UsuarioService],
      multi: true,
    },
  ],
};

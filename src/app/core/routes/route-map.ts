export const routeMap = {
  login: () => import('../../auth/login/login'),
  register: () => import('../../auth/register/register'),
  recover: () => import('../../auth/recover-password/recover-password'),
  verifycode: () => import('../../auth/verify-code/verify-code'),
  resetpassword: () => import('../../auth/reset-password/reset-password'),
  authcallback: () => import('../../auth/auth-callback/auth-callback'),
  dashboard: () => import('../../dashboard/dashboard'),
  pagoexitoso: () => import('../../dashboard/pages/payment/pago-existoso/pago-existoso'),
  pagofallido: () => import('../../dashboard/pages/payment/pago-fallido/pago-fallido'),
  pagopendiente: () => import('../../dashboard/pages/payment/pago-pendiente/pago-pendiente'),
};

export function extendRouteMap(menus: any[]) {
  menus.forEach((menu) => {
    if (!(menu.pathMenu in routeMap)) {
      (routeMap as any)[menu.pathMenu] = () =>
        import(`../../dashboard/pages/${menu.pathMenu}/${menu.pathMenu}.ts`);
    }
  });
}

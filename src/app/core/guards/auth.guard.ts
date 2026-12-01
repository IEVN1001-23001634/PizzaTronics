
import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router
} from '@angular/router';

import { Auth } from '../services/auth';

export const authGuard: CanActivateFn = async (
  route: ActivatedRouteSnapshot
) => {
  const auth = inject(Auth);
  const router = inject(Router);

  const usuario = await auth.verificarSesion();

  if (!usuario) {
    return router.parseUrl('/login');
  }

  const roles = route.data['roles'] as string[] | undefined;

  if (roles && !auth.tienePermiso(roles, usuario)) {
    const destino = auth.rutaInicial(usuario);

    if (destino === '/login') {
      return router.parseUrl('/login');
    }

    return router.parseUrl(destino);
  }

  return true;
};

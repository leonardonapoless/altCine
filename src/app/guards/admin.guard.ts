import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UsuarioService } from '../servicos/usuario.service';

export const adminGuard: CanActivateFn = (_route, state) => {
  const usuarioService = inject(UsuarioService);
  const router = inject(Router);
  if (!usuarioService.estaLogado()) {
    return router.createUrlTree(['/login'], { queryParams: { redirect: state.url } });
  }
  if (usuarioService.ehAdmin()) {
    return true;
  }
  return router.createUrlTree(['/']);
};

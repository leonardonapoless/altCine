import { Routes } from '@angular/router';
import { HomeComponent } from './componentes/home/home.component';
import { adminGuard } from './guards/admin.guard';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'home', component: HomeComponent },
  {
    path: 'login',
    loadComponent: () => import('./componentes/login/login.component').then((m) => m.LoginComponent)
  },
  {
    path: 'cadastro',
    loadComponent: () => import('./componentes/cadastro/cadastro.component').then((m) => m.CadastroComponent)
  },
  {
    path: 'filmes',
    loadComponent: () => import('./componentes/filmes/filmes/filmes.component').then((m) => m.FilmesComponent)
  },
  {
    path: 'nacional',
    loadComponent: () => import('./componentes/filmes/filmes/filmes.component').then((m) => m.FilmesComponent),
    data: { categoria: 'NACIONAL' }
  },
  {
    path: 'internacional',
    loadComponent: () => import('./componentes/filmes/filmes/filmes.component').then((m) => m.FilmesComponent),
    data: { categoria: 'INTERNACIONAL' }
  },
  {
    path: 'throwbacks',
    loadComponent: () => import('./componentes/filmes/filmes/filmes.component').then((m) => m.FilmesComponent),
    data: { categoria: 'THROWBACKS' }
  },
  {
    path: 'filmes/:id',
    loadComponent: () =>
      import('./componentes/filmes/filmes-dados/filmes-dados.component').then((m) => m.FilmesDadosComponent)
  },
  {
    path: 'planos',
    loadComponent: () => import('./componentes/planos/planos.component').then((m) => m.PlanosComponent)
  },
  {
    path: 'perfil',
    loadComponent: () => import('./componentes/perfil/perfil.component').then((m) => m.PerfilComponent),
    canActivate: [authGuard]
  },
  {
    path: 'gerenciar',
    loadComponent: () => import('./componentes/gerenciar/gerenciar.component').then((m) => m.GerenciarComponent),
    canActivate: [adminGuard]
  },
  { path: '**', redirectTo: '' }
];

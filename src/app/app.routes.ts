import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'veiculos',
    loadComponent: () =>
      import('./features/veiculos/veiculos.component').then((m) => m.VeiculosComponent),
    canActivate: [authGuard],
  },
  { path: '', redirectTo: 'veiculos', pathMatch: 'full' },
  { path: '**', redirectTo: 'veiculos' },
];

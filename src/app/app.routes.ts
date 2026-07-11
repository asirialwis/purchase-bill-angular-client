import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

/**
 * Application routes with lazy loading and auth guard.
 *
 * - /login — Public login page
 * - /purchase-bill — Protected purchase bill page (requires auth)
 * - All other routes redirect to login
 */
export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/login/login.component').then(m => m.LoginComponent),
    title: 'Sign In — Purchase Bill'
  },
  {
    path: 'purchase-bill',
    loadComponent: () =>
      import('./features/purchase-bill/purchase-bill.component').then(m => m.PurchaseBillComponent),
    canActivate: [authGuard],
    title: 'Purchase Bill — Enhanzer'
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];

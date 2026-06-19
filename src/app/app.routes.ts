import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { superAdminGuard } from './core/guards/super-admin.guard';

export const routes: Routes = [
  // ── Públicas ────────────────────────────────────────────────────────────────
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent),
  },
  {
    path: 'marketplace',
    loadComponent: () =>
      import('./pages/marketplace/marketplace.component').then(m => m.MarketplaceComponent),
  },
  {
    path: 'marketplace/producto/:id',
    loadComponent: () =>
      import('./pages/marketplace/product-detail/product-detail.component').then(
        m => m.ProductDetailComponent
      ),
  },
  {
    path: 'productores',
    loadComponent: () =>
      import('./pages/productores/productores.component').then(m => m.ProductoresComponent),
  },
  {
    path: 'productores/:id',
    loadComponent: () =>
      import('./pages/productores/productor-profile/productor-profile.component').then(
        m => m.ProductorProfileComponent
      ),
  },
  {
    path: 'blog',
    loadComponent: () => import('./pages/blog/blog.component').then(m => m.BlogComponent),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/auth/login/login.component').then(m => m.LoginComponent),
  },
  {
    path: 'registro',
    loadComponent: () =>
      import('./pages/auth/registro/registro.component').then(m => m.RegistroComponent),
  },

  // ── Privadas ─────────────────────────────────────────────────────────────────
  {
    path: 'admin/super',
    loadComponent: () =>
      import('./pages/admin/super/super-admin.component').then(m => m.SuperAdminComponent),
    canActivate: [superAdminGuard], // role === 'admin'
  },
  {
    path: 'admin/productor',
    loadComponent: () =>
      import('./pages/admin/productor/producer-dashboard.component').then(
        m => m.ProducerDashboardComponent
      ),
    canActivate: [authGuard],
  },

  // ── Catch-all ────────────────────────────────────────────────────────────────
  { path: '**', redirectTo: '' },
];

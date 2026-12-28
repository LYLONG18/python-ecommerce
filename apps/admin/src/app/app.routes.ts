import { Routes } from '@angular/router';
import { adminGuard, guestAdminGuard } from './core/guards/admin-auth.guard';
import { AdminShellComponent } from './shared/components/admin-shell/admin-shell';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestAdminGuard],
    title: 'Admin Sign In | Pro Fashion',
    loadComponent: () =>
      import('./features/login/admin-login-page').then((m) => m.AdminLoginPageComponent),
  },
  {
    path: '',
    component: AdminShellComponent,
    canActivate: [adminGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'Store overview | Pro Fashion Admin',
        loadComponent: () =>
          import('./features/dashboard/dashboard-page').then((m) => m.DashboardPageComponent),
      },
      {
        path: 'orders',
        title: 'Orders Queue | Pro Fashion Admin',
        loadComponent: () =>
          import('./features/orders/orders-page').then((m) => m.OrdersPageComponent),
      },
      {
        path: 'orders/:orderNumber',
        title: 'Order Detail | Pro Fashion Admin',
        loadComponent: () =>
          import('./features/orders/order-detail-page').then(
            (m) => m.OrderDetailPageComponent,
          ),
      },
      {
        path: 'products',
        title: 'Product Catalog | Pro Fashion Admin',
        loadComponent: () =>
          import('./features/products/products-page').then((m) => m.ProductsPageComponent),
      },
      {
        path: 'products/new',
        title: 'New Product | Pro Fashion Admin',
        loadComponent: () =>
          import('./features/products/product-new-page').then(
            (m) => m.ProductNewPageComponent,
          ),
      },
      {
        path: 'products/:id/edit',
        title: 'Edit Product | Pro Fashion Admin',
        loadComponent: () =>
          import('./features/products/product-edit-page').then(
            (m) => m.ProductEditPageComponent,
          ),
      },
      {
        path: 'inventory',
        title: 'Inventory Stock Matrix | Pro Fashion Admin',
        loadComponent: () =>
          import('./features/inventory/inventory-page').then((m) => m.InventoryPageComponent),
      },
      {
        path: 'inventory/movements',
        title: 'Stock Movements Ledger | Pro Fashion Admin',
        loadComponent: () =>
          import('./features/inventory/movements-page').then((m) => m.MovementsPageComponent),
      },
      {
        path: 'dispatch',
        title: 'Live Fleet Dispatch | Pro Fashion Admin',
        loadComponent: () =>
          import('./features/dispatch/dispatch-page').then((m) => m.DispatchPageComponent),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];

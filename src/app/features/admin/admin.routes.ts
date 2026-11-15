import { Routes } from '@angular/router';
import { adminGuard } from '../../core/guards/admin.guard';
import { guestGuard } from '../../core/guards/guest.guard';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./login/admin-login.page').then((m) => m.AdminLoginPage),
  },
  {
    path: '',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('../../layouts/admin-layout/admin-layout').then(
        (m) => m.AdminLayout,
      ),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./dashboard/dashboard.page').then((m) => m.DashboardPage),
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./products/product-list.page').then((m) => m.ProductListPage),
      },
      {
        path: 'products/create',
        loadComponent: () =>
          import('./products/product-form.page').then((m) => m.ProductFormPage),
      },
      {
        path: 'products/edit/:id',
        loadComponent: () =>
          import('./products/product-form.page').then((m) => m.ProductFormPage),
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./categories/categories.page').then((m) => m.CategoriesPage),
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('./orders/orders.page').then((m) => m.OrdersPage),
      },
      {
        path: 'orders/:id',
        loadComponent: () =>
          import('./orders/order-details.page').then((m) => m.OrderDetailsPage),
      },
      {
        path: 'customers',
        loadComponent: () =>
          import('./customers/customers.page').then((m) => m.CustomersPage),
      },
      {
        path: 'customers/:id',
        loadComponent: () =>
          import('./customers/customer-details.page').then(
            (m) => m.CustomerDetailsPage,
          ),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./settings/settings.page').then((m) => m.SettingsPage),
      },
    ],
  },
];

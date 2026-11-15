import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.scss',
})
export class AdminLayout {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly sidebarOpen = signal(false);
  readonly user = this.auth.user;

  readonly links = [
    { path: '/admin', label: 'Dashboard', icon: 'pi-chart-bar', exact: true },
    { path: '/admin/products', label: 'Products', icon: 'pi-box', exact: false },
    { path: '/admin/categories', label: 'Categories', icon: 'pi-tags', exact: false },
    { path: '/admin/orders', label: 'Orders', icon: 'pi-shopping-cart', exact: false },
    { path: '/admin/customers', label: 'Customers', icon: 'pi-users', exact: false },
    { path: '/admin/settings', label: 'Settings', icon: 'pi-cog', exact: false },
  ];

  constructor() {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.sidebarOpen.set(false));
  }

  toggleSidebar(): void {
    this.sidebarOpen.update((v) => !v);
  }

  logout(): void {
    this.auth.logout();
  }
}

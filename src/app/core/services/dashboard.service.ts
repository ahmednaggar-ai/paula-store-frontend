import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, delay, forkJoin, map, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MOCK_SALES_CHART } from '../data/mock-data';
import { DashboardData, DashboardStatistics } from '../models';
import { CustomerService } from './customer.service';
import { OrderService } from './order.service';
import { ProductService } from './product.service';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly productService = inject(ProductService);
  private readonly orderService = inject(OrderService);
  private readonly customerService = inject(CustomerService);
  private readonly baseUrl = `${environment.apiUrl}/dashboard`;

  getDashboard(): Observable<DashboardData> {
    if (!environment.useMockApi) {
      return this.http.get<DashboardData>(this.baseUrl);
    }

    return forkJoin({
      products: this.productService.getProducts(),
      orders: this.orderService.getOrders(),
      customers: this.customerService.getCustomers(),
    }).pipe(
      delay(300),
      map(({ products, orders, customers }) => {
        const revenue = orders.reduce((sum, order) => sum + order.total, 0);
        const lowStockProducts = products.data
          .filter((p) => p.stock > 0 && p.stock <= 10)
          .sort((a, b) => a.stock - b.stock)
          .slice(0, 5);

        const statistics: DashboardStatistics = {
          totalProducts: products.total,
          totalOrders: orders.length,
          totalRevenue: Number(revenue.toFixed(2)),
          totalCustomers: customers.length,
          pendingOrders: orders.filter((o) => o.status === 'pending').length,
          lowStockCount: products.data.filter((p) => p.stock <= 10).length,
          revenueChangePercent: 12.4,
          ordersChangePercent: 8.1,
        };

        return {
          statistics,
          salesChart: MOCK_SALES_CHART,
          recentOrders: orders.slice(0, 5),
          lowStockProducts,
        };
      }),
    );
  }
}

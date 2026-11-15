export interface DashboardStatistics {
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  pendingOrders: number;
  lowStockCount: number;
  revenueChangePercent: number;
  ordersChangePercent: number;
}

export interface SalesChartPoint {
  label: string;
  revenue: number;
  orders: number;
}

export interface DashboardData {
  statistics: DashboardStatistics;
  salesChart: SalesChartPoint[];
  recentOrders: import('./order.model').Order[];
  lowStockProducts: import('./product.model').Product[];
}

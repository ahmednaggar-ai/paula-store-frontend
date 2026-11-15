import { CurrencyPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ChartModule } from 'primeng/chart';
import { DashboardData } from '../../../core/models';
import { DashboardService } from '../../../core/services/dashboard.service';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';

@Component({
  selector: 'app-dashboard-page',
  imports: [CurrencyPipe, DatePipe, TitleCasePipe, RouterLink, ChartModule, LoadingState],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.scss',
})
export class DashboardPage implements OnInit {
  private readonly dashboardService = inject(DashboardService);

  readonly loading = signal(true);
  readonly data = signal<DashboardData | null>(null);
  readonly chartData = signal<{
    labels: string[];
    datasets: Array<{
      label: string;
      data: number[];
      borderColor: string;
      backgroundColor: string;
      fill?: boolean;
      tension?: number;
    }>;
  } | undefined>(undefined);
  readonly chartOptions = {
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#c9d1d9' } },
    },
    scales: {
      x: {
        ticks: { color: '#8b949e' },
        grid: { color: 'rgba(255,255,255,0.05)' },
      },
      y: {
        ticks: { color: '#8b949e' },
        grid: { color: 'rgba(255,255,255,0.05)' },
      },
    },
  };

  ngOnInit(): void {
    this.dashboardService.getDashboard().subscribe({
      next: (data) => {
        this.data.set(data);
        this.chartData.set({
          labels: data.salesChart.map((p) => p.label),
          datasets: [
            {
              label: 'Revenue',
              data: data.salesChart.map((p) => p.revenue),
              borderColor: '#e85d04',
              backgroundColor: 'rgba(232, 93, 4, 0.18)',
              fill: true,
              tension: 0.35,
            },
            {
              label: 'Orders',
              data: data.salesChart.map((p) => p.orders),
              borderColor: '#60a5fa',
              backgroundColor: 'transparent',
              tension: 0.35,
            },
          ],
        });
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}

import { CurrencyPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { debounceTime } from 'rxjs';
import { Order, OrderStatus } from '../../../core/models';
import { OrderService } from '../../../core/services/order.service';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';

@Component({
  selector: 'app-orders-page',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe, DatePipe, TitleCasePipe, LoadingState],
  templateUrl: './orders.page.html',
  styleUrl: './orders.page.scss',
})
export class OrdersPage implements OnInit {
  private readonly orderService = inject(OrderService);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(true);
  readonly orders = signal<Order[]>([]);
  readonly statuses: Array<OrderStatus | ''> = [
    '',
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'delivered',
    'cancelled',
  ];

  readonly filters = this.fb.nonNullable.group({
    search: [''],
    status: ['' as OrderStatus | ''],
  });

  ngOnInit(): void {
    this.load();
    this.filters.valueChanges.pipe(debounceTime(250)).subscribe(() => this.load());
  }

  load(): void {
    this.loading.set(true);
    const { search, status } = this.filters.getRawValue();
    this.orderService
      .getOrders({
        search: search || undefined,
        status: status || undefined,
      })
      .subscribe({
        next: (orders) => {
          this.orders.set(orders);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }
}

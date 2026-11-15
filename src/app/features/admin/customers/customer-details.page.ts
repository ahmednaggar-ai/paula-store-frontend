import { CurrencyPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CustomerDetails, Order } from '../../../core/models';
import { CustomerService } from '../../../core/services/customer.service';
import { OrderService } from '../../../core/services/order.service';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';

@Component({
  selector: 'app-customer-details-page',
  imports: [RouterLink, CurrencyPipe, DatePipe, TitleCasePipe, LoadingState],
  templateUrl: './customer-details.page.html',
  styleUrl: './customer-details.page.scss',
})
export class CustomerDetailsPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly customerService = inject(CustomerService);
  private readonly orderService = inject(OrderService);

  readonly loading = signal(true);
  readonly customer = signal<CustomerDetails | null>(null);
  readonly orders = signal<Order[]>([]);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    forkJoin({
      customer: this.customerService.getCustomerById(id),
      orders: this.orderService.getOrdersByCustomer(id),
    }).subscribe({
      next: ({ customer, orders }) => {
        this.customer.set(customer);
        this.orders.set(orders);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}

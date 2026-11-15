import { CurrencyPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Order } from '../../../core/models';
import { OrderService } from '../../../core/services/order.service';

@Component({
  selector: 'app-order-tracking-page',
  imports: [ReactiveFormsModule, CurrencyPipe, DatePipe, TitleCasePipe],
  templateUrl: './order-tracking.page.html',
  styleUrl: './order-tracking.page.scss',
})
export class OrderTrackingPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly orderService = inject(OrderService);
  private readonly route = inject(ActivatedRoute);

  readonly loading = signal(false);
  readonly error = signal('');
  readonly order = signal<Order | null>(null);

  readonly form = this.fb.nonNullable.group({
    orderNumber: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
  });

  ngOnInit(): void {
    const orderNumber = this.route.snapshot.queryParamMap.get('order');
    if (orderNumber) {
      this.form.controls.orderNumber.setValue(orderNumber);
    }
  }

  track(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.order.set(null);
    const { orderNumber, email } = this.form.getRawValue();

    this.orderService.trackOrder(orderNumber, email).subscribe({
      next: (order) => {
        this.order.set(order);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message || 'Order not found.');
        this.loading.set(false);
      },
    });
  }
}

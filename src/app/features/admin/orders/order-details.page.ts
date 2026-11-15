import { CurrencyPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Toast } from 'primeng/toast';
import { Order, OrderStatus } from '../../../core/models';
import { OrderService } from '../../../core/services/order.service';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';

@Component({
  selector: 'app-order-details-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CurrencyPipe,
    DatePipe,
    TitleCasePipe,
    Toast,
    LoadingState,
  ],
  providers: [MessageService],
  templateUrl: './order-details.page.html',
  styleUrl: './order-details.page.scss',
})
export class OrderDetailsPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly orderService = inject(OrderService);
  private readonly fb = inject(FormBuilder);
  private readonly messages = inject(MessageService);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly order = signal<Order | null>(null);
  readonly statuses: OrderStatus[] = [
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'delivered',
    'cancelled',
  ];

  readonly statusForm = this.fb.nonNullable.group({
    status: ['pending' as OrderStatus, Validators.required],
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.orderService.getOrderById(id).subscribe({
      next: (order) => {
        this.order.set(order);
        this.statusForm.controls.status.setValue(order.status);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  updateStatus(): void {
    const current = this.order();
    if (!current) return;
    this.saving.set(true);
    this.orderService
      .updateStatus(current.id, this.statusForm.controls.status.value)
      .subscribe({
        next: (order) => {
          this.order.set(order);
          this.saving.set(false);
          this.messages.add({ severity: 'success', summary: 'Status updated' });
        },
        error: (err: Error) => {
          this.saving.set(false);
          this.messages.add({ severity: 'error', summary: err.message });
        },
      });
  }
}

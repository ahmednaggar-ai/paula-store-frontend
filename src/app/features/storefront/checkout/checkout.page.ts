import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { OrderService } from '../../../core/services/order.service';
import { PaymentMethod } from '../../../core/models';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { PricePipe } from '../../../shared/pipes/price.pipe';

@Component({
  selector: 'app-checkout-page',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe, PricePipe, EmptyState],
  templateUrl: './checkout.page.html',
  styleUrl: './checkout.page.scss',
})
export class CheckoutPage {
  private readonly fb = inject(FormBuilder);
  private readonly cartService = inject(CartService);
  private readonly orderService = inject(OrderService);
  private readonly router = inject(Router);

  readonly items = this.cartService.items;
  readonly summary = this.cartService.summary;
  readonly submitting = signal(false);
  readonly error = signal('');
  readonly successOrder = signal<string | null>(null);

  readonly paymentOptions: Array<{ label: string; value: PaymentMethod }> = [
    { label: 'Credit / Debit Card', value: 'card' },
    { label: 'PayPal', value: 'paypal' },
    { label: 'Cash on Delivery', value: 'cod' },
  ];

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.minLength(8)]],
    addressLine1: ['', Validators.required],
    addressLine2: [''],
    city: ['', Validators.required],
    state: ['', Validators.required],
    postalCode: ['', Validators.required],
    country: ['United States', Validators.required],
    paymentMethod: ['card' as PaymentMethod, Validators.required],
    notes: [''],
  });

  submit(): void {
    if (!this.items().length) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.error.set('');
    const value = this.form.getRawValue();

    this.orderService
      .createOrder({
        shippingAddress: {
          fullName: value.fullName,
          email: value.email,
          phone: value.phone,
          addressLine1: value.addressLine1,
          addressLine2: value.addressLine2 || undefined,
          city: value.city,
          state: value.state,
          postalCode: value.postalCode,
          country: value.country,
        },
        paymentMethod: value.paymentMethod,
        notes: value.notes || undefined,
        items: this.items().map((item) => ({
          productId: item.productId,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
        })),
      })
      .subscribe({
        next: (order) => {
          this.cartService.clear();
          this.successOrder.set(order.orderNumber);
          this.submitting.set(false);
        },
        error: (err: Error) => {
          this.error.set(err.message || 'Checkout failed.');
          this.submitting.set(false);
        },
      });
  }

  goTrack(): void {
    void this.router.navigate(['/track-order'], {
      queryParams: { order: this.successOrder() },
    });
  }
}

import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MOCK_ORDERS, discountedPrice } from '../data/mock-data';
import {
  CheckoutPayload,
  Order,
  OrderFilters,
  OrderStatus,
} from '../models';
import { ProductService } from './product.service';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly productService = inject(ProductService);
  private readonly baseUrl = `${environment.apiUrl}/orders`;
  private orders: Order[] = structuredClone(MOCK_ORDERS);

  getOrders(filters: OrderFilters = {}): Observable<Order[]> {
    if (!environment.useMockApi) {
      let params = new HttpParams();
      if (filters.search) params = params.set('search', filters.search);
      if (filters.status) params = params.set('status', filters.status);
      return this.http.get<Order[]>(this.baseUrl, { params });
    }

    let data = [...this.orders];
    if (filters.status) {
      data = data.filter((o) => o.status === filters.status);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      data = data.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerEmail.toLowerCase().includes(q),
      );
    }
    data.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    return of(data).pipe(delay(250));
  }

  getOrderById(id: string): Observable<Order> {
    if (!environment.useMockApi) {
      return this.http.get<Order>(`${this.baseUrl}/${id}`);
    }
    const order = this.orders.find((o) => o.id === id);
    return order
      ? of(structuredClone(order)).pipe(delay(200))
      : throwError(() => new Error('Order not found'));
  }

  trackOrder(orderNumber: string, email: string): Observable<Order> {
    if (!environment.useMockApi) {
      return this.http.get<Order>(`${this.baseUrl}/track`, {
        params: { orderNumber, email },
      });
    }
    const order = this.orders.find(
      (o) =>
        o.orderNumber.toLowerCase() === orderNumber.toLowerCase() &&
        o.customerEmail.toLowerCase() === email.toLowerCase(),
    );
    return order
      ? of(structuredClone(order)).pipe(delay(300))
      : throwError(() => new Error('Order not found'));
  }

  updateStatus(id: string, status: OrderStatus): Observable<Order> {
    if (!environment.useMockApi) {
      return this.http.patch<Order>(`${this.baseUrl}/${id}/status`, { status });
    }
    const index = this.orders.findIndex((o) => o.id === id);
    if (index < 0) {
      return throwError(() => new Error('Order not found'));
    }
    this.orders[index] = {
      ...this.orders[index],
      status,
      updatedAt: new Date().toISOString(),
      trackingNumber:
        status === 'shipped' && !this.orders[index].trackingNumber
          ? `1Z${Date.now().toString().slice(-12)}`
          : this.orders[index].trackingNumber,
    };
    return of(structuredClone(this.orders[index])).pipe(delay(250));
  }

  createOrder(payload: CheckoutPayload): Observable<Order> {
    if (!environment.useMockApi) {
      return this.http.post<Order>(this.baseUrl, payload);
    }

    return new Observable<Order>((subscriber) => {
      this.productService.getProducts().subscribe({
        next: (res) => {
          const catalog = new Map(res.data.map((p) => [p.id, p]));
          const items = payload.items
            .map((line) => {
              const product = catalog.get(line.productId);
              if (!product) return null;
              return {
                productId: product.id,
                name: product.name,
                image: product.images[0] ?? '',
                size: line.size,
                color: line.color,
                quantity: line.quantity,
                unitPrice: product.price,
                discountPercent: product.discountPercent,
              };
            })
            .filter((item): item is NonNullable<typeof item> => !!item);

          const subtotal = items.reduce(
            (sum, item) => sum + item.unitPrice * item.quantity,
            0,
          );
          const discount = items.reduce((sum, item) => {
            const unit = discountedPrice(item.unitPrice, item.discountPercent);
            return sum + (item.unitPrice - unit) * item.quantity;
          }, 0);
          const afterDiscount = subtotal - discount;
          const shipping = afterDiscount >= 150 ? 0 : 12;
          const now = new Date().toISOString();
          const order: Order = {
            id: `ord-${Date.now()}`,
            orderNumber: `PAU-${10000 + this.orders.length + 1}`,
            customerId: `cust-${Date.now()}`,
            customerName: payload.shippingAddress.fullName,
            customerEmail: payload.shippingAddress.email,
            items,
            shippingAddress: payload.shippingAddress,
            paymentMethod: payload.paymentMethod,
            status: 'pending',
            subtotal: Number(subtotal.toFixed(2)),
            discount: Number(discount.toFixed(2)),
            shipping,
            total: Number((afterDiscount + shipping).toFixed(2)),
            notes: payload.notes,
            createdAt: now,
            updatedAt: now,
          };
          this.orders = [order, ...this.orders];
          subscriber.next(structuredClone(order));
          subscriber.complete();
        },
        error: (err) => subscriber.error(err),
      });
    }).pipe(delay(400));
  }

  getOrdersByCustomer(customerId: string): Observable<Order[]> {
    if (!environment.useMockApi) {
      return this.http.get<Order[]>(`${this.baseUrl}`, {
        params: { customerId },
      });
    }
    return of(
      this.orders.filter((o) => o.customerId === customerId),
    ).pipe(delay(200));
  }
}

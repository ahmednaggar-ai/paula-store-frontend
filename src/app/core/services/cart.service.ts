import { Injectable, computed, signal } from '@angular/core';
import { CartItem, CartSummary, Product } from '../models';
import { discountedPrice } from '../data/mock-data';

const STORAGE_KEY = 'paula_cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly itemsSignal = signal<CartItem[]>(this.readStorage());

  readonly items = this.itemsSignal.asReadonly();
  readonly itemCount = computed(() =>
    this.itemsSignal().reduce((sum, item) => sum + item.quantity, 0),
  );
  readonly summary = computed<CartSummary>(() => {
    const items = this.itemsSignal();
    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const discount = items.reduce((sum, item) => {
      const unit = discountedPrice(item.price, item.discountPercent);
      return sum + (item.price - unit) * item.quantity;
    }, 0);
    const afterDiscount = subtotal - discount;
    const shipping = afterDiscount >= 150 || afterDiscount === 0 ? 0 : 12;
    return {
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: Number(subtotal.toFixed(2)),
      discount: Number(discount.toFixed(2)),
      shipping,
      total: Number((afterDiscount + shipping).toFixed(2)),
    };
  });

  addItem(
    product: Product,
    size: string,
    colorName: string,
    quantity = 1,
  ): void {
    const color = product.colors.find((c) => c.name === colorName);
    if (!color) {
      return;
    }

    const existing = this.itemsSignal().find(
      (item) =>
        item.productId === product.id &&
        item.size === size &&
        item.color === colorName,
    );

    if (existing) {
      this.updateQuantity(
        existing.id,
        Math.min(existing.quantity + quantity, existing.maxStock || 99),
      );
      return;
    }

    const item: CartItem = {
      id: `${product.id}-${size}-${colorName}`,
      productId: product.id,
      name: product.name,
      slug: product.slug,
      image: product.images[0] ?? '',
      price: product.price,
      discountPercent: product.discountPercent,
      size,
      color: colorName,
      colorHex: color.hex,
      quantity,
      maxStock: product.stock || 99,
    };

    this.persist([item, ...this.itemsSignal()]);
  }

  updateQuantity(itemId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeItem(itemId);
      return;
    }

    this.persist(
      this.itemsSignal().map((item) =>
        item.id === itemId
          ? { ...item, quantity: Math.min(quantity, item.maxStock || 99) }
          : item,
      ),
    );
  }

  removeItem(itemId: string): void {
    this.persist(this.itemsSignal().filter((item) => item.id !== itemId));
  }

  clear(): void {
    this.persist([]);
  }

  private persist(items: CartItem[]): void {
    this.itemsSignal.set(items);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  private readStorage(): CartItem[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  }
}

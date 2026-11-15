import { CurrencyPipe, KeyValuePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Dialog } from 'primeng/dialog';
import { Toast } from 'primeng/toast';
import { Subscription, catchError, of } from 'rxjs';
import { Product, ProductSize } from '../../../core/models';
import { CartService } from '../../../core/services/cart.service';
import { ProductService } from '../../../core/services/product.service';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { ProductCard } from '../../../shared/components/product-card/product-card';
import { ProductCardSkeleton } from '../../../shared/components/product-card-skeleton/product-card-skeleton';
import { PricePipe } from '../../../shared/pipes/price.pipe';

const THUMB_LIMIT = 4;
const ALL_SIZES: ProductSize[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'];


@Component({
  selector: 'app-product-details-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CurrencyPipe,
    KeyValuePipe,
    PricePipe,
    ProductCard,
    ProductCardSkeleton,
    EmptyState,
    Toast,
    Dialog,
  ],
  providers: [MessageService],
  templateUrl: './product-details.page.html',
  styleUrl: './product-details.page.scss',
})
export class ProductDetailsPage implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly fb = inject(FormBuilder);
  private readonly messages = inject(MessageService);
  private readonly subs = new Subscription();

  readonly loading = signal(true);
  readonly relatedLoading = signal(false);
  readonly error = signal('');
  readonly product = signal<Product | null>(null);
  readonly related = signal<Product[]>([]);
  readonly relatedSlots = [1, 2, 3, 4];
  readonly allSizes = ALL_SIZES;
  readonly activeImage = signal(0);
  readonly galleryOpen = signal(false);
  readonly lightboxIndex = signal(0);

  readonly imageCount = computed(() => this.product()?.images.length ?? 0);
  readonly hasGalleryOverflow = computed(() => this.imageCount() > THUMB_LIMIT);
  /**
   * Sliding strip: selected image is always first, then the next ones.
   * With overflow, show 3 thumbs + More. Otherwise show all.
   */
  readonly thumbIndexes = computed(() => {
    const count = this.imageCount();
    if (count === 0) {
      return [] as number[];
    }
    const start = this.activeImage();
    const visible = count <= THUMB_LIMIT ? count : 3;
    return Array.from({ length: visible }, (_, offset) => (start + offset) % count);
  });
  readonly morePreviewIndex = computed(() => {
    const count = this.imageCount();
    if (count <= THUMB_LIMIT) {
      return 0;
    }
    return (this.activeImage() + 3) % count;
  });
  readonly extraImageCount = computed(() => Math.max(0, this.imageCount() - 3));

  readonly form = this.fb.nonNullable.group({
    size: ['', Validators.required],
    color: ['', Validators.required],
    quantity: [1, [Validators.required, Validators.min(1)]],
  });

  ngOnInit(): void {
    this.subs.add(
      this.route.paramMap.subscribe((params) => {
        const id = params.get('id');
        if (!id) return;
        this.loadProduct(id);
      }),
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  isSizeAvailable(size: ProductSize, product: Product): boolean {
    return product.sizes.includes(size);
  }

  selectImage(index: number): void {
    this.activeImage.set(index);
  }

  /** Advance the under-image strip (selected becomes the next/previous photo). */
  stripPrev(): void {
    const count = this.imageCount();
    if (count <= 1) return;
    this.activeImage.update((i) => (i - 1 + count) % count);
  }

  stripNext(): void {
    const count = this.imageCount();
    if (count <= 1) return;
    this.activeImage.update((i) => (i + 1) % count);
  }

  openGallery(startIndex = this.activeImage()): void {
    if (this.imageCount() <= 1) {
      return;
    }
    const max = this.imageCount() - 1;
    this.lightboxIndex.set(Math.min(Math.max(startIndex, 0), Math.max(max, 0)));
    this.galleryOpen.set(true);
  }

  onGalleryVisibleChange(visible: boolean): void {
    this.galleryOpen.set(visible);
    if (!visible) {
      this.activeImage.set(this.lightboxIndex());
    }
  }

  lightboxPrev(): void {
    const count = this.imageCount();
    if (count <= 1) return;
    this.lightboxIndex.update((i) => (i - 1 + count) % count);
  }

  lightboxNext(): void {
    const count = this.imageCount();
    if (count <= 1) return;
    this.lightboxIndex.update((i) => (i + 1) % count);
  }

  addToCart(): void {
    const product = this.product();
    if (!product) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (product.stock <= 0) {
      this.messages.add({
        severity: 'warn',
        summary: 'Sold out',
        detail: 'This product is currently unavailable.',
      });
      return;
    }

    const { size, color, quantity } = this.form.getRawValue();
    this.cartService.addItem(product, size, color, quantity);
    this.messages.add({
      severity: 'success',
      summary: 'Added to cart',
      detail: `${product.name} · ${size} / ${color}`,
    });
  }

  private loadProduct(idOrSlug: string): void {
    this.loading.set(true);
    this.relatedLoading.set(true);
    this.related.set([]);
    this.error.set('');

    this.subs.add(
      this.productService.getProductBySlug(idOrSlug).subscribe({
        next: (product) => {
          this.product.set(product);
          this.activeImage.set(0);
          this.form.reset({
            size: product.sizes[0] ?? '',
            color: product.colors[0]?.name ?? '',
            quantity: 1,
          });
          this.loading.set(false);
          this.loadRelated(idOrSlug);
        },
        error: () => {
          this.error.set('Product not found.');
          this.loading.set(false);
          this.relatedLoading.set(false);
        },
      }),
    );
  }

  private loadRelated(idOrSlug: string): void {
    this.relatedLoading.set(true);
    this.subs.add(
      this.productService
        .getRelatedProducts(idOrSlug, 4)
        .pipe(catchError(() => of({ productId: idOrSlug, data: [] as Product[], total: 0 })))
        .subscribe((res) => {
          this.related.set(res.data ?? []);
          this.relatedLoading.set(false);
        }),
    );
  }
}

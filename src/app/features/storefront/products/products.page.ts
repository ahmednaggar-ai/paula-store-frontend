import { CurrencyPipe } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Select } from 'primeng/select';
import { Slider } from 'primeng/slider';
import {
  Subject,
  Subscription,
  catchError,
  debounceTime,
  distinctUntilChanged,
  filter,
  map,
  of,
  switchMap,
  tap,
} from 'rxjs';
import { Product, ProductFilters, ProductSize } from '../../../core/models';
import { ShopSortOption } from '../../../core/models/shop-meta.model';
import { StorefrontCategory } from '../../../core/models/storefront-bootstrap.model';
import { ProductService } from '../../../core/services/product.service';
import { ShopMetaService } from '../../../core/services/shop-meta.service';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { ProductCard } from '../../../shared/components/product-card/product-card';
import { ProductCardSkeleton } from '../../../shared/components/product-card-skeleton/product-card-skeleton';

@Component({
  selector: 'app-products-page',
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    ProductCard,
    ProductCardSkeleton,
    EmptyState,
    Select,
    Slider,
  ],
  templateUrl: './products.page.html',
  styleUrl: './products.page.scss',
})
export class ProductsPage implements OnInit, OnDestroy {
  private readonly productService = inject(ProductService);
  private readonly shopMetaService = inject(ShopMetaService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  private readonly reload$ = new Subject<void>();
  private readonly subs = new Subscription();
  private suppressFilterChanges = true;
  private metaLoaded = false;
  private queryLoaded = false;
  private initialLoadDone = false;

  readonly loading = signal(true);
  readonly products = signal<Product[]>([]);
  readonly categories = signal<StorefrontCategory[]>([]);
  readonly skeletonSlots = [1, 2, 3, 4, 5, 6, 7, 8];
  readonly availableSizes = signal<ProductSize[]>(['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size']);
  readonly priceBounds = signal({ min: 0, max: 200, step: 5 });
  readonly sortOptions = signal<ShopSortOption[]>([
    { label: 'Newest', value: 'newest' },
    { label: 'Price: Low to High', value: 'price-asc' },
    { label: 'Price: High to Low', value: 'price-desc' },
    { label: 'Name', value: 'name-asc' },
  ]);

  readonly filtersForm = this.fb.nonNullable.group({
    search: [''],
    categorySlug: [''],
    sort: ['newest' as ProductFilters['sort']],
    sizes: [[] as ProductSize[]],
    price: [[0, 200] as [number, number]],
  });

  readonly resultLabel = computed(() => {
    if (this.loading()) {
      return 'Updating results…';
    }
    const count = this.products().length;
    return `${count} product${count === 1 ? '' : 's'}`;
  });

  ngOnInit(): void {
    this.subs.add(
      this.reload$
        .pipe(
          tap(() => this.loading.set(true)),
          switchMap(() => {
            const value = this.filtersForm.getRawValue();
            const filters: ProductFilters = {
              visibleOnly: true,
              search: value.search || undefined,
              categorySlug: value.categorySlug || undefined,
              sort: value.sort,
              sizes: value.sizes.length ? value.sizes : undefined,
              minPrice: value.price[0],
              maxPrice: value.price[1],
            };

            return this.productService.getProducts(filters).pipe(
              catchError(() =>
                of({ data: [] as Product[], total: 0, page: 1, pageSize: 0 }),
              ),
            );
          }),
        )
        .subscribe({
          next: (res) => {
            this.products.set(res.data ?? []);
            this.loading.set(false);
          },
          error: () => {
            this.products.set([]);
            this.loading.set(false);
          },
        }),
    );

    this.subs.add(
      this.shopMetaService.getShopMeta().subscribe({
        next: (meta) => {
          this.suppressFilterChanges = true;
          this.categories.set(meta.categories);
          this.availableSizes.set(meta.filters.sizes);
          this.sortOptions.set(meta.filters.sortOptions);
          this.priceBounds.set({
            min: meta.filters.price.min,
            max: meta.filters.price.max,
            step: meta.filters.price.step,
          });
          this.filtersForm.controls.price.setValue(
            [meta.filters.price.min, meta.filters.price.max],
            { emitEvent: false },
          );
          this.metaLoaded = true;
          this.tryInitialLoad();
        },
        error: () => {
          this.metaLoaded = true;
          this.tryInitialLoad();
        },
      }),
    );

    this.subs.add(
      this.route.queryParamMap.subscribe((params) => {
        this.suppressFilterChanges = true;
        this.filtersForm.patchValue(
          {
            categorySlug: params.get('category') ?? '',
            search: params.get('q') ?? '',
          },
          { emitEvent: false },
        );
        this.queryLoaded = true;

        if (this.initialLoadDone) {
          Promise.resolve().then(() => {
            this.suppressFilterChanges = false;
            this.reload$.next();
          });
          return;
        }

        this.tryInitialLoad();
      }),
    );

    this.subs.add(
      this.filtersForm.valueChanges
        .pipe(
          filter(() => !this.suppressFilterChanges && this.initialLoadDone),
          debounceTime(250),
          map(() => this.filtersForm.getRawValue()),
          distinctUntilChanged(
            (a, b) =>
              a.search === b.search &&
              a.categorySlug === b.categorySlug &&
              a.sort === b.sort &&
              a.price[0] === b.price[0] &&
              a.price[1] === b.price[1] &&
              a.sizes.length === b.sizes.length &&
              a.sizes.every((size, i) => size === b.sizes[i]),
          ),
        )
        .subscribe((value) => {
          const category = this.route.snapshot.queryParamMap.get('category') ?? '';
          const q = this.route.snapshot.queryParamMap.get('q') ?? '';
          const categoryOrSearchChanged =
            (value.search || '') !== q || (value.categorySlug || '') !== category;

          void this.router.navigate([], {
            relativeTo: this.route,
            queryParams: {
              q: value.search || null,
              category: value.categorySlug || null,
            },
            queryParamsHandling: 'merge',
          });

          if (!categoryOrSearchChanged) {
            this.reload$.next();
          }
        }),
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
    this.reload$.complete();
  }

  toggleSize(size: ProductSize): void {
    const current = this.filtersForm.controls.sizes.value;
    const next = current.includes(size)
      ? current.filter((s) => s !== size)
      : [...current, size];
    this.filtersForm.controls.sizes.setValue(next);
  }

  clearFilters(): void {
    const bounds = this.priceBounds();
    this.filtersForm.reset({
      search: '',
      categorySlug: '',
      sort: 'newest',
      sizes: [],
      price: [bounds.min, bounds.max],
    });
  }

  private tryInitialLoad(): void {
    if (!this.metaLoaded || !this.queryLoaded || this.initialLoadDone) {
      return;
    }

    this.initialLoadDone = true;
    Promise.resolve().then(() => {
      this.suppressFilterChanges = false;
      this.reload$.next();
    });
  }
}

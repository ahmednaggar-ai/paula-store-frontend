import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, delay, map, of, shareReplay, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  MOCK_CATEGORIES,
  MOCK_PRODUCTS,
  discountedPrice,
  slugify,
} from '../data/mock-data';
import {
  ApiListResponse,
  Product,
  ProductFilters,
  ProductPayload,
  RelatedProductsResponse,
} from '../models';
import { resolveMediaUrl, toStoredMediaUrl } from '../utils/media-url';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/products`;
  private products: Product[] = structuredClone(MOCK_PRODUCTS);
  private catalog$: Observable<ApiListResponse<Product>> | null = null;

  getProducts(filters: ProductFilters = {}): Observable<ApiListResponse<Product>> {
    if (this.isInitialCatalog(filters)) {
      if (!this.catalog$) {
        this.catalog$ = this.fetchProducts(filters).pipe(shareReplay(1));
      }
      return this.catalog$;
    }

    return this.fetchProducts(filters);
  }

  private isInitialCatalog(filters: ProductFilters): boolean {
    return (
      filters.visibleOnly === true &&
      filters.search == null &&
      filters.categoryId == null &&
      filters.categorySlug == null &&
      filters.minPrice == null &&
      filters.maxPrice == null &&
      !filters.sizes?.length &&
      !filters.colors?.length &&
      filters.sort == null &&
      filters.featured == null &&
      filters.bestSeller == null &&
      filters.isNew == null &&
      filters.status == null
    );
  }

  private fetchProducts(filters: ProductFilters): Observable<ApiListResponse<Product>> {
    if (!environment.useMockApi) {
      let params = new HttpParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '') {
          return;
        }
        // Colors filter is handled later by a dedicated endpoint.
        if (key === 'colors') {
          return;
        }
        params = params.set(key, Array.isArray(value) ? value.join(',') : String(value));
      });
      return this.http.get<ApiListResponse<Product>>(this.baseUrl, { params }).pipe(
        map((res) => {
          const data = Array.isArray(res?.data) ? res.data : [];
          return {
            data: data.map((product) => this.normalizeProduct(product)),
            total: res?.total ?? data.length,
            page: res?.page ?? 1,
            pageSize: res?.pageSize ?? data.length,
          };
        }),
        catchError(() => of({ data: [] as Product[], total: 0, page: 1, pageSize: 0 })),
      );
    }

    let data = [...this.products];

    if (filters.visibleOnly) {
      data = data.filter((p) => p.visible && p.status === 'active');
    }
    if (filters.status) {
      data = data.filter((p) => p.status === filters.status);
    }
    if (filters.categoryId) {
      data = data.filter((p) => p.categoryId === filters.categoryId);
    }
    if (filters.categorySlug) {
      data = data.filter((p) => p.categorySlug === filters.categorySlug);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      data = data.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      );
    }
    if (filters.minPrice !== undefined) {
      data = data.filter(
        (p) => discountedPrice(p.price, p.discountPercent) >= filters.minPrice!,
      );
    }
    if (filters.maxPrice !== undefined) {
      data = data.filter(
        (p) => discountedPrice(p.price, p.discountPercent) <= filters.maxPrice!,
      );
    }
    if (filters.sizes?.length) {
      data = data.filter((p) => p.sizes.some((s) => filters.sizes!.includes(s)));
    }
    if (filters.colors?.length) {
      data = data.filter((p) =>
        p.colors.some((c) => filters.colors!.includes(c.name)),
      );
    }
    if (filters.featured) {
      data = data.filter((p) => p.featured);
    }
    if (filters.bestSeller) {
      data = data.filter((p) => p.bestSeller);
    }
    if (filters.isNew) {
      data = data.filter((p) => p.isNew);
    }

    switch (filters.sort) {
      case 'price-asc':
        data.sort(
          (a, b) =>
            discountedPrice(a.price, a.discountPercent) -
            discountedPrice(b.price, b.discountPercent),
        );
        break;
      case 'price-desc':
        data.sort(
          (a, b) =>
            discountedPrice(b.price, b.discountPercent) -
            discountedPrice(a.price, a.discountPercent),
        );
        break;
      case 'name-asc':
        data.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'newest':
      default:
        data.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
    }

    return of({ data, total: data.length, page: 1, pageSize: data.length }).pipe(
      delay(250),
    );
  }

  /** Storefront detail: GET /api/products/slug/:id — uses detail response only, no list fallback. */
  getProductBySlug(id: string): Observable<Product> {
    if (!environment.useMockApi) {
      return this.http
        .get<Product>(`${this.baseUrl}/slug/${id}`)
        .pipe(map((product) => this.normalizeProduct(product)));
    }
    const product = this.products.find((p) => String(p.id) === String(id));
    return product
      ? of(structuredClone(product)).pipe(delay(200))
      : throwError(() => new Error('Product not found'));
  }

  getProductById(id: string): Observable<Product> {
    if (!environment.useMockApi) {
      return this.http
        .get<Product>(`${this.baseUrl}/${id}`)
        .pipe(map((product) => this.normalizeProduct(product)));
    }
    const product = this.products.find((p) => String(p.id) === String(id));
    return product
      ? of(structuredClone(product)).pipe(delay(200))
      : throwError(() => new Error('Product not found'));
  }

  /** GET /api/products/:id/related?limit=4 — `:id` accepts product id or slug. */
  getRelatedProducts(idOrSlug: string, limit = 4): Observable<RelatedProductsResponse> {
    if (!environment.useMockApi) {
      const params = new HttpParams().set('limit', String(limit));
      return this.http
        .get<RelatedProductsResponse>(`${this.baseUrl}/${idOrSlug}/related`, { params })
        .pipe(
          map((res) => {
            const data = Array.isArray(res?.data) ? res.data : [];
            return {
              productId: res?.productId ?? String(idOrSlug),
              data: data.map((product) => this.normalizeProduct(product)),
              total: res?.total ?? data.length,
            };
          }),
          catchError(() =>
            of({ productId: String(idOrSlug), data: [] as Product[], total: 0 }),
          ),
        );
    }

    return of(this.mockRelatedProducts(idOrSlug, limit)).pipe(delay(200));
  }

  private mockRelatedProducts(idOrSlug: string, limit: number): RelatedProductsResponse {
    const current = this.products.find(
      (p) => String(p.id) === String(idOrSlug) || p.slug === idOrSlug,
    );
    if (!current) {
      return { productId: String(idOrSlug), data: [], total: 0 };
    }

    const currentPrice = discountedPrice(current.price, current.discountPercent);
    const scored = this.products
      .filter(
        (p) =>
          p.id !== current.id &&
          p.visible &&
          p.status === 'active',
      )
      .map((product) => {
        let score = 0;
        if (product.categoryId === current.categoryId || product.categorySlug === current.categorySlug) {
          score += 100;
        }
        const price = discountedPrice(product.price, product.discountPercent);
        const priceDelta = Math.abs(price - currentPrice);
        score += Math.max(0, 40 - priceDelta);

        if (product.featured && current.featured) score += 12;
        if (product.bestSeller && current.bestSeller) score += 12;
        if (product.isNew && current.isNew) score += 12;
        if (product.stock > 0) score += 8;

        const sizeOverlap = product.sizes.filter((size) => current.sizes.includes(size)).length;
        score += sizeOverlap * 2;

        return { product, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((entry) => structuredClone(entry.product));

    return {
      productId: current.id,
      data: scored,
      total: scored.length,
    };
  }

  createProduct(payload: ProductPayload): Observable<Product> {
    if (!environment.useMockApi) {
      return this.http.post<Product>(this.baseUrl, this.toApiPayload(payload));
    }

    const category = MOCK_CATEGORIES.find((c) => c.id === payload.categoryId);
    const now = new Date().toISOString();
    const product: Product = {
      ...payload,
      id: `prod-${Date.now()}`,
      slug: slugify(payload.name),
      categorySlug: category?.slug ?? 'hoodies',
      createdAt: now,
      updatedAt: now,
    };
    this.products = [product, ...this.products];
    return of(structuredClone(product)).pipe(delay(300));
  }

  updateProduct(id: string, payload: ProductPayload): Observable<Product> {
    if (!environment.useMockApi) {
      return this.http.put<Product>(`${this.baseUrl}/${id}`, this.toApiPayload(payload));
    }

    const index = this.products.findIndex((p) => p.id === id);
    if (index < 0) {
      return throwError(() => new Error('Product not found'));
    }

    const category = MOCK_CATEGORIES.find((c) => c.id === payload.categoryId);
    const updated: Product = {
      ...this.products[index],
      ...payload,
      slug: slugify(payload.name),
      categorySlug: category?.slug ?? this.products[index].categorySlug,
      updatedAt: new Date().toISOString(),
    };
    this.products[index] = updated;
    return of(structuredClone(updated)).pipe(delay(300));
  }

  deleteProduct(id: string): Observable<void> {
    if (!environment.useMockApi) {
      return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }
    this.products = this.products.filter((p) => p.id !== id);
    return of(void 0).pipe(delay(200));
  }

  toggleVisibility(id: string): Observable<Product> {
    if (!environment.useMockApi) {
      return this.http.patch<Product>(`${this.baseUrl}/${id}/visibility`, {});
    }
    const product = this.products.find((p) => p.id === id);
    if (!product) {
      return throwError(() => new Error('Product not found'));
    }
    product.visible = !product.visible;
    product.updatedAt = new Date().toISOString();
    return of(structuredClone(product)).pipe(delay(200));
  }

  private toApiPayload(payload: ProductPayload): ProductPayload {
    return { ...payload, images: (payload.images ?? []).map((image) => toStoredMediaUrl(image)) };
  }

  private normalizeProduct(product: Product): Product {
    return {
      ...product,
      images: (product.images ?? []).map((image) => resolveMediaUrl(image)),
    };
  }
}

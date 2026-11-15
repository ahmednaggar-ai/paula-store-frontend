import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MOCK_CATEGORIES, MOCK_PRODUCTS, slugify } from '../data/mock-data';
import { Category, CategoryPayload } from '../models';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/categories`;
  private categories: Category[] = structuredClone(MOCK_CATEGORIES);

  getCategories(): Observable<Category[]> {
    if (!environment.useMockApi) {
      return this.http.get<Category[]>(this.baseUrl);
    }
    const withCounts = this.categories.map((category) => ({
      ...category,
      productCount: MOCK_PRODUCTS.filter((p) => p.categoryId === category.id)
        .length,
    }));
    return of(withCounts).pipe(delay(200));
  }

  getCategoryBySlug(slug: string): Observable<Category> {
    if (!environment.useMockApi) {
      return this.http.get<Category>(`${this.baseUrl}/slug/${slug}`);
    }
    const category = this.categories.find((c) => c.slug === slug);
    return category
      ? of(structuredClone(category)).pipe(delay(150))
      : throwError(() => new Error('Category not found'));
  }

  getCategoryById(id: string): Observable<Category> {
    if (!environment.useMockApi) {
      return this.http.get<Category>(`${this.baseUrl}/${id}`);
    }
    const category = this.categories.find((c) => c.id === id);
    return category
      ? of(structuredClone(category)).pipe(delay(150))
      : throwError(() => new Error('Category not found'));
  }

  createCategory(payload: CategoryPayload): Observable<Category> {
    if (!environment.useMockApi) {
      return this.http.post<Category>(this.baseUrl, payload);
    }
    const now = new Date().toISOString();
    const category: Category = {
      id: `cat-${Date.now()}`,
      name: payload.name,
      slug: slugify(payload.name),
      description: payload.description,
      image: payload.image,
      productCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    this.categories = [...this.categories, category];
    return of(structuredClone(category)).pipe(delay(250));
  }

  updateCategory(id: string, payload: CategoryPayload): Observable<Category> {
    if (!environment.useMockApi) {
      return this.http.put<Category>(`${this.baseUrl}/${id}`, payload);
    }
    const index = this.categories.findIndex((c) => c.id === id);
    if (index < 0) {
      return throwError(() => new Error('Category not found'));
    }
    const updated: Category = {
      ...this.categories[index],
      ...payload,
      slug: slugify(payload.name),
      updatedAt: new Date().toISOString(),
    };
    this.categories[index] = updated;
    return of(structuredClone(updated)).pipe(delay(250));
  }

  deleteCategory(id: string): Observable<void> {
    if (!environment.useMockApi) {
      return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }
    this.categories = this.categories.filter((c) => c.id !== id);
    return of(void 0).pipe(delay(200));
  }
}

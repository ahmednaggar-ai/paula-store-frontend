import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, shareReplay } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ShopMetaResponse } from '../models/shop-meta.model';
import { resolveMediaUrl } from '../utils/media-url';

@Injectable({ providedIn: 'root' })
export class ShopMetaService {
  private readonly http = inject(HttpClient);
  private cache$: Observable<ShopMetaResponse> | null = null;

  getShopMeta(): Observable<ShopMetaResponse> {
    if (!this.cache$) {
      this.cache$ = this.http
        .get<ShopMetaResponse>(`${environment.apiUrl}/storefront/shop-meta`)
        .pipe(
          map((res) => ({
            ...res,
            categories: [...res.categories]
              .map((category) => ({
                ...category,
                image: resolveMediaUrl(category.image),
              }))
              .sort((a, b) => a.sortOrder - b.sortOrder),
          })),
          shareReplay(1),
        );
    }
    return this.cache$;
  }
}

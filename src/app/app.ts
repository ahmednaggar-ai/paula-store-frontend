import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { catchError, forkJoin, from, of, switchMap } from 'rxjs';
import { AppLoaderService } from './core/services/app-loader.service';
import { ProductService } from './core/services/product.service';
import { StorefrontBootstrapService } from './core/services/storefront-bootstrap.service';
import {
  collectHomeCriticalUrls,
  preloadImages,
  waitForDomImages,
  whenUiSettled,
} from './core/utils/page-ready';
import { PaulaLoader } from './shared/components/paula-loader/paula-loader';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, PaulaLoader],
  template: `
    @if (loader.visible()) {
      <app-paula-loader [overlay]="true" [mode]="loader.mode()" />
    }
    <router-outlet />
  `,
  styles: `
    :host {
      display: block;
      min-height: 100vh;
    }
  `,
})
export class App implements OnInit {
  readonly loader = inject(AppLoaderService);
  private readonly bootstrap = inject(StorefrontBootstrapService);
  private readonly products = inject(ProductService);

  ngOnInit(): void {
    // Initial open only — page navigations use skeletons instead of the overlay.
    this.loader.show({ mode: 'full' });
    forkJoin({
      bootstrap: this.bootstrap.load().pipe(
        catchError(() => {
          this.loader.hide();
          return of(null);
        }),
      ),
      products: this.products
        .getProducts({ visibleOnly: true })
        .pipe(catchError(() => of({ data: [], total: 0, page: 1, pageSize: 0 }))),
    })
      .pipe(
        switchMap(({ bootstrap, products }) =>
          from(
            (async () => {
              await preloadImages(collectHomeCriticalUrls(bootstrap, products));
              await whenUiSettled();
              await waitForDomImages(document);
            })(),
          ),
        ),
      )
      .subscribe({
        next: () => this.loader.hide(),
        error: () => this.loader.hide(),
      });
  }
}

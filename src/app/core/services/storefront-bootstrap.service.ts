import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, shareReplay, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  StorefrontBootstrap,
  StorefrontCategory,
} from '../models/storefront-bootstrap.model';
import { resolveMediaUrl } from '../utils/media-url';

@Injectable({ providedIn: 'root' })
export class StorefrontBootstrapService {
  private readonly http = inject(HttpClient);
  private readonly bootstrapSignal = signal<StorefrontBootstrap | null>(null);
  private readonly loadingSignal = signal(false);
  private readonly errorSignal = signal<string | null>(null);
  private request$: Observable<StorefrontBootstrap> | null = null;

  readonly bootstrap = this.bootstrapSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();
  readonly ready = computed(() => this.bootstrapSignal() !== null);

  readonly site = computed(() => this.bootstrapSignal()?.site ?? null);
  readonly navigation = computed(() => this.bootstrapSignal()?.navigation ?? null);
  readonly landing = computed(() => this.bootstrapSignal()?.landing ?? null);
  readonly about = computed(() => this.bootstrapSignal()?.about ?? null);
  readonly faqs = computed(() => this.bootstrapSignal()?.faqs ?? []);
  readonly media = computed(() => this.bootstrapSignal()?.media ?? null);

  readonly categories = computed(() => {
    const list = this.bootstrapSignal()?.categories ?? [];
    return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
  });

  readonly navCategories = computed(() =>
    this.categories().filter((category) => category.showInNav),
  );

  load(): Observable<StorefrontBootstrap> {
    const cached = this.bootstrapSignal();
    if (cached) {
      return of(cached);
    }

    if (!this.request$) {
      this.loadingSignal.set(true);
      this.errorSignal.set(null);
      this.request$ = this.http
        .get<StorefrontBootstrap>(`${environment.apiUrl}/storefront/bootstrap`)
        .pipe(
          map((data) => this.normalize(data)),
          tap({
            next: (data) => {
              this.bootstrapSignal.set(data);
              this.loadingSignal.set(false);
            },
            error: () => {
              this.loadingSignal.set(false);
              this.errorSignal.set('Unable to load storefront content.');
              this.request$ = null;
            },
          }),
          catchError((err) => {
            this.request$ = null;
            throw err;
          }),
          shareReplay(1),
        );
    }

    return this.request$;
  }

  private normalize(data: StorefrontBootstrap): StorefrontBootstrap {
    return {
      ...data,
      categories: data.categories.map(
        (category): StorefrontCategory => ({
          ...category,
          image: resolveMediaUrl(category.image),
        }),
      ),
      landing: {
        ...data.landing,
        hero: {
          ...data.landing.hero,
          desktopImage: resolveMediaUrl(data.landing.hero.desktopImage),
          mobileImage: resolveMediaUrl(data.landing.hero.mobileImage),
        },
        story: {
          ...data.landing.story,
          image: resolveMediaUrl(data.landing.story.image),
        },
      },
      about: {
        ...data.about,
        image: resolveMediaUrl(data.about.image),
      },
      media: {
        loaderMark: resolveMediaUrl(data.media.loaderMark),
        heroDesktop: resolveMediaUrl(data.media.heroDesktop),
        heroMobile: resolveMediaUrl(data.media.heroMobile),
        heroStory: resolveMediaUrl(data.media.heroStory),
      },
    };
  }
}

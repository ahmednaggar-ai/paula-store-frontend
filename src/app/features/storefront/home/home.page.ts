import { NgStyle } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../../core/models';
import { ProductService } from '../../../core/services/product.service';
import { StorefrontBootstrapService } from '../../../core/services/storefront-bootstrap.service';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';
import { SupportNotice } from '../../../shared/components/support-notice/support-notice';
import { ProductCard } from '../../../shared/components/product-card/product-card';
import { resolveMediaUrl } from '../../../core/utils/media-url';

@Component({
  selector: 'app-home-page',
  imports: [NgStyle, RouterLink, ProductCard, LoadingState, EmptyState, SupportNotice],
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
})
export class HomePage implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly bootstrapService = inject(StorefrontBootstrapService);

  readonly loading = signal(true);
  readonly featured = signal<Product[]>([]);
  readonly newArrivals = signal<Product[]>([]);
  readonly bestSellers = signal<Product[]>([]);

  readonly storeError = this.bootstrapService.error;
  readonly landing = this.bootstrapService.landing;
  readonly categories = this.bootstrapService.categories;
  readonly media = this.bootstrapService.media;

  readonly heroStyle = computed(() => {
    const mobile =
      this.landing()?.hero.mobileImage || this.media()?.heroMobile || '';
    return mobile ? { '--hero-mobile-image': `url('${mobile}')` } : {};
  });

  readonly storyStyle = computed(() => {
    const image =
      this.landing()?.story.image ||
      this.media()?.heroStory ||
      resolveMediaUrl('/images/hero/hero-story.jpg');
    return {
      'background-image': `linear-gradient(160deg, rgba(232, 93, 4, 0.25), transparent 50%), url('${image}')`,
    };
  });

  ngOnInit(): void {
    this.bootstrapService.load().subscribe({ error: () => undefined });

    this.productService.getProducts({ visibleOnly: true }).subscribe({
      next: (res) => {
        this.featured.set(res.data.filter((p) => p.featured).slice(0, 4));
        this.newArrivals.set(res.data.filter((p) => p.isNew).slice(0, 4));
        this.bestSellers.set(res.data.filter((p) => p.bestSeller).slice(0, 4));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}

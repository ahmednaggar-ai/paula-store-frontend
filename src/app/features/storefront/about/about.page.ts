import { NgStyle } from '@angular/common';
import { Component, OnInit, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StorefrontBootstrapService } from '../../../core/services/storefront-bootstrap.service';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';
import { SupportNotice } from '../../../shared/components/support-notice/support-notice';
import { resolveMediaUrl } from '../../../core/utils/media-url';

@Component({
  selector: 'app-about-page',
  imports: [NgStyle, RouterLink, LoadingState, SupportNotice],
  templateUrl: './about.page.html',
  styleUrl: './about.page.scss',
})
export class AboutPage implements OnInit {
  private readonly bootstrapService = inject(StorefrontBootstrapService);

  readonly storeError = this.bootstrapService.error;
  readonly about = this.bootstrapService.about;

  readonly visualStyle = computed(() => {
    const image = this.about()?.image || resolveMediaUrl('/images/masks/moto-mask-05.jpg');
    return {
      'background-image': `linear-gradient(145deg, rgba(0, 0, 0, 0.2), rgba(0, 0, 0, 0.55)), url('${image}')`,
    };
  });

  ngOnInit(): void {
    this.bootstrapService.load().subscribe({ error: () => undefined });
  }
}

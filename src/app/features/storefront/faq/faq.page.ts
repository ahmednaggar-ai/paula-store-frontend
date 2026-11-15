import { Component, OnInit, inject, signal } from '@angular/core';
import { Accordion, AccordionContent, AccordionHeader, AccordionPanel } from 'primeng/accordion';
import { StorefrontBootstrapService } from '../../../core/services/storefront-bootstrap.service';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';
import { SupportNotice } from '../../../shared/components/support-notice/support-notice';

@Component({
  selector: 'app-faq-page',
  imports: [Accordion, AccordionPanel, AccordionHeader, AccordionContent, LoadingState, SupportNotice],
  templateUrl: './faq.page.html',
  styleUrl: './faq.page.scss',
})
export class FaqPage implements OnInit {
  private readonly bootstrapService = inject(StorefrontBootstrapService);

  readonly loading = signal(true);
  readonly storeError = this.bootstrapService.error;
  readonly faqs = this.bootstrapService.faqs;

  ngOnInit(): void {
    this.bootstrapService.load().subscribe({
      next: () => this.loading.set(false),
      error: () => this.loading.set(false),
    });
  }
}

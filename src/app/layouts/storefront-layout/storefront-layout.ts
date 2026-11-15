import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { CartService } from '../../core/services/cart.service';
import { ContactService } from '../../core/services/contact.service';
import { StorefrontBootstrapService } from '../../core/services/storefront-bootstrap.service';

@Component({
  selector: 'app-storefront-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ReactiveFormsModule],
  templateUrl: './storefront-layout.html',
  styleUrl: './storefront-layout.scss',
})
export class StorefrontLayout implements OnInit {
  private readonly cartService = inject(CartService);
  private readonly contactService = inject(ContactService);
  private readonly bootstrapService = inject(StorefrontBootstrapService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  readonly mobileOpen = signal(false);
  readonly cartCount = this.cartService.itemCount;
  readonly newsletterMessage = signal('');
  readonly year = new Date().getFullYear();

  readonly site = this.bootstrapService.site;
  readonly navigation = this.bootstrapService.navigation;
  readonly navCategories = this.bootstrapService.navCategories;

  readonly newsletterForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  constructor() {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.mobileOpen.set(false));
  }

  ngOnInit(): void {
    this.bootstrapService.load().subscribe({ error: () => undefined });
  }

  toggleMobile(): void {
    this.mobileOpen.update((open) => !open);
  }

  submitNewsletter(): void {
    if (this.newsletterForm.invalid) {
      this.newsletterForm.markAllAsTouched();
      return;
    }

    this.contactService
      .subscribeNewsletter(this.newsletterForm.getRawValue())
      .subscribe({
        next: (res) => {
          this.newsletterMessage.set(res.message);
          this.newsletterForm.reset();
        },
        error: () => this.newsletterMessage.set('Unable to subscribe right now.'),
      });
  }
}

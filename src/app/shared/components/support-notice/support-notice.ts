import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-support-notice',
  imports: [RouterLink],
  template: `
    <section class="notice" role="alert">
      <p class="section__eyebrow">PAULA</p>
      <h1>Something went wrong</h1>
      <p>Please contact support and we will help you from here.</p>
      <div class="notice__actions">
        <a class="btn" routerLink="/contact">Contact support</a>
        <a class="btn btn--ghost" href="mailto:hello@paula.store">hello&#64;paula.store</a>
      </div>
    </section>
  `,
  styles: `
    .notice {
      display: grid;
      justify-items: center;
      gap: 0.85rem;
      margin: 4rem auto;
      max-width: 36rem;
      padding: 2.5rem 1.25rem;
      text-align: center;
    }

    h1 {
      margin: 0;
      text-transform: uppercase;
    }

    p {
      margin: 0;
      color: var(--paula-muted);
    }

    .notice__actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.75rem;
      margin-top: 0.5rem;
    }
  `,
})
export class SupportNotice {}

import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  template: `
    <div class="state state--empty">
      <div class="state__icon" aria-hidden="true">∅</div>
      <h3>{{ title() }}</h3>
      <p>{{ message() }}</p>
      <ng-content />
    </div>
  `,
  styles: `
    .state {
      display: grid;
      place-items: center;
      gap: 0.75rem;
      padding: 3rem 1.25rem;
      text-align: center;
      border: 1px dashed color-mix(in srgb, var(--paula-border) 80%, transparent);
      background: color-mix(in srgb, var(--paula-surface) 70%, transparent);
    }

    .state__icon {
      font-size: 1.75rem;
      color: var(--paula-accent);
      opacity: 0.8;
    }

    h3 {
      margin: 0;
      font-family: var(--font-display);
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }

    p {
      margin: 0;
      max-width: 28rem;
      color: var(--paula-muted);
    }
  `,
})
export class EmptyState {
  readonly title = input('Nothing here yet');
  readonly message = input('Try adjusting your filters or check back soon.');
}

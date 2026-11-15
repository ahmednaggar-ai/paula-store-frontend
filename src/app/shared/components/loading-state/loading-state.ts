import { Component, input } from '@angular/core';
import { ProgressSpinner } from 'primeng/progressspinner';

@Component({
  selector: 'app-loading-state',
  imports: [ProgressSpinner],
  template: `
    <div class="state state--loading" role="status" aria-live="polite">
      <p-progress-spinner strokeWidth="3" [style]="{ width: '42px', height: '42px' }" />
      <p>{{ message() }}</p>
    </div>
  `,
  styles: `
    .state {
      display: grid;
      place-items: center;
      gap: 1rem;
      padding: 3rem 1rem;
      color: var(--paula-muted);
      text-align: center;
    }
  `,
})
export class LoadingState {
  readonly message = input('Loading...');
}

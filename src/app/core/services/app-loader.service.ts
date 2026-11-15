import { Injectable, signal } from '@angular/core';
import { Observable, finalize } from 'rxjs';

export type AppLoaderMode = 'full' | 'soft';

export interface AppLoaderOptions {
  mode?: AppLoaderMode;
}

@Injectable({ providedIn: 'root' })
export class AppLoaderService {
  /** Visible from first paint so the brand mark shows before any API returns. */
  private readonly visibleSignal = signal(true);
  private readonly modeSignal = signal<AppLoaderMode>('full');
  private previousOverflow = '';

  readonly visible = this.visibleSignal.asReadonly();
  readonly mode = this.modeSignal.asReadonly();

  constructor() {
    this.lockScroll();
  }

  /** Show Paula loader until `hide()` is called (e.g. after endpoint success). */
  show(options: AppLoaderOptions = {}): void {
    const mode = options.mode ?? 'full';
    this.modeSignal.set(mode);

    if (mode === 'full') {
      this.lockScroll();
    } else {
      this.unlockScroll();
    }

    this.visibleSignal.set(true);
  }

  /** Show loader for the lifetime of an observable, then hide on complete/error. */
  track<T>(source: Observable<T>, options: AppLoaderOptions = {}): Observable<T> {
    this.show(options);
    return source.pipe(finalize(() => this.hide()));
  }

  hide(): void {
    this.visibleSignal.set(false);
    this.unlockScroll();
  }

  private lockScroll(): void {
    if (typeof document === 'undefined') return;
    if (document.body.style.overflow !== 'hidden') {
      this.previousOverflow = document.body.style.overflow;
    }
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }

  private unlockScroll(): void {
    if (typeof document === 'undefined') return;
    document.documentElement.style.overflow = '';
    document.body.style.overflow = this.previousOverflow || '';
    this.previousOverflow = '';
  }
}

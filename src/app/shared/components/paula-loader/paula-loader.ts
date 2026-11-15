import { Component, input } from '@angular/core';
import { AppLoaderMode } from '../../../core/services/app-loader.service';
import { PAULA_LOADER_MARK_URL } from './paula-loader-mark';

/** Data-URI mark — paints in the same frame as the wordmark (no image request). */
const LOADER_MARK = `url('${PAULA_LOADER_MARK_URL}')`;

@Component({
  selector: 'app-paula-loader',
  templateUrl: './paula-loader.html',
  styleUrl: './paula-loader.scss',
  host: {
    '[class.is-overlay]': 'overlay()',
    '[class.is-full]': 'mode() === "full"',
    '[class.is-soft]': 'mode() === "soft"',
    '[style.--loader-mark]': 'LOADER_MARK',
    role: 'status',
    'aria-live': 'polite',
    'aria-busy': 'true',
    'aria-label': 'Loading Paula Store',
  },
})
export class PaulaLoader {
  readonly LOADER_MARK = LOADER_MARK;

  /** Full-screen fixed overlay. */
  readonly overlay = input(false);
  /** `full` covers the app; `soft` is a light veil over content. */
  readonly mode = input<AppLoaderMode>('full');
}

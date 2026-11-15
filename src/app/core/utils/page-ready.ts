import { ApiListResponse, Product } from '../models';
import { StorefrontBootstrap } from '../models/storefront-bootstrap.model';

/** Preload image URLs into the browser cache (resolve on load or error). */
export function preloadImages(urls: string[]): Promise<void> {
  const unique = [...new Set(urls.map((url) => url?.trim()).filter(Boolean))];
  if (!unique.length || typeof Image === 'undefined') {
    return Promise.resolve();
  }

  return Promise.all(
    unique.map(
      (url) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.decoding = 'async';
          img.onload = () => resolve();
          img.onerror = () => resolve();
          img.src = url;
        }),
    ),
  ).then(() => undefined);
}

/** Hero, categories, story, and home product-card images shown above the fold. */
export function collectHomeCriticalUrls(
  bootstrap: StorefrontBootstrap | null,
  products: ApiListResponse<Product> | null,
): string[] {
  const urls: string[] = [];

  if (bootstrap) {
    urls.push(
      bootstrap.landing?.hero?.desktopImage,
      bootstrap.landing?.hero?.mobileImage,
      bootstrap.landing?.story?.image,
      bootstrap.media?.heroDesktop,
      bootstrap.media?.heroMobile,
      bootstrap.media?.heroStory,
      bootstrap.about?.image,
      ...(bootstrap.categories ?? []).map((category) => category.image),
    );
  }

  const data = products?.data ?? [];
  const homeCards = [
    ...data.filter((p) => p.featured).slice(0, 4),
    ...data.filter((p) => p.isNew).slice(0, 4),
    ...data.filter((p) => p.bestSeller).slice(0, 4),
  ];

  for (const product of homeCards) {
    const image = product.images?.[0];
    if (image) {
      urls.push(image);
    }
  }

  return urls;
}

/** Wait until fonts + two animation frames so layout can settle under the overlay. */
export async function whenUiSettled(): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font failures
    }
  }

  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

/** After the route paints, wait for `<img>` elements currently in the document. */
export async function waitForDomImages(root: ParentNode = document): Promise<void> {
  if (typeof document === 'undefined') {
    return;
  }

  // Angular may need a couple ticks to put images into the DOM under the overlay.
  let images: HTMLImageElement[] = [];
  for (let attempt = 0; attempt < 8; attempt++) {
    await new Promise<void>((resolve) => setTimeout(resolve, attempt === 0 ? 0 : 40));
    await whenUiSettled();
    images = Array.from(root.querySelectorAll('img'));
    if (images.length) {
      break;
    }
  }

  if (!images.length) {
    return;
  }

  await Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) {
            resolve();
            return;
          }
          img.addEventListener('load', () => resolve(), { once: true });
          img.addEventListener('error', () => resolve(), { once: true });
        }),
    ),
  );
}

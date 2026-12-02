/**
 * Path the app is served under, taken from <base href>.
 * '' when the app runs at the site root (local dev, Cloudflare),
 * '/paula-store-frontend' on GitHub Pages.
 */
function appBasePath(): string {
  if (typeof document === 'undefined') {
    return '';
  }
  try {
    return new URL(document.baseURI).pathname.replace(/\/+$/, '');
  } catch {
    return '';
  }
}

/** Put the app base path in front of a root-relative URL such as /images/x.jpg. */
function withBasePath(path: string): string {
  const base = appBasePath();
  if (!base || !path.startsWith('/') || path.startsWith('//') || path.startsWith(`${base}/`)) {
    return path;
  }
  return `${base}${path}`;
}

/** Normalize bootstrap media URLs (map placeholder CDN to local public paths). */
export function resolveMediaUrl(url: string | null | undefined): string {
  if (!url) {
    return '';
  }

  try {
    const parsed = new URL(url, typeof window !== 'undefined' ? window.location.origin : 'http://localhost');
    if (parsed.hostname === 'cdn.example.com') {
      return withBasePath(parsed.pathname);
    }
    return withBasePath(url);
  } catch {
    return withBasePath(url.startsWith('/') ? url : `/${url}`);
  }
}

/** Undo resolveMediaUrl's base path before sending a URL back to the API. */
export function toStoredMediaUrl(url: string): string {
  const base = appBasePath();
  return base && url.startsWith(`${base}/`) ? url.slice(base.length) : url;
}

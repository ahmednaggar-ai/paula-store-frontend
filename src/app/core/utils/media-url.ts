/** Normalize bootstrap media URLs (map placeholder CDN to local public paths). */
export function resolveMediaUrl(url: string | null | undefined): string {
  if (!url) {
    return '';
  }

  try {
    const parsed = new URL(url, typeof window !== 'undefined' ? window.location.origin : 'http://localhost');
    if (parsed.hostname === 'cdn.example.com') {
      return parsed.pathname;
    }
    return url;
  } catch {
    return url.startsWith('/') ? url : `/${url}`;
  }
}

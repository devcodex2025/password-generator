/**
 * Canonical base locale for routing and metadata. Legacy `ua` rows and URLs
 * are treated as `uk` so alias comparisons never look like a fallback.
 */
export function normalizeLocale(locale: string | null | undefined): string {
  const normalized = String(locale || 'en').trim().toLowerCase();
  const base = normalized.split(/[-_]/)[0] || 'en';
  return base === 'ua' ? 'uk' : base;
}

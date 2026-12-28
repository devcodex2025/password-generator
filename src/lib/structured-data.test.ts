import { describe, expect, it } from 'vitest';
import { buildHomeJsonLdScripts } from '@/lib/home-structured-data';
import { SITE_LOGO_URL, buildBreadcrumbJsonLd } from '@/lib/structured-data';

describe('structured data helpers', () => {
  it('builds a BreadcrumbList with sequential positions', () => {
    const result = buildBreadcrumbJsonLd([
      { name: 'Home', item: 'https://www.generatepasswordto.me/en' },
      { name: 'Guides', item: 'https://www.generatepasswordto.me/en/guides' },
    ]);
    expect(result).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: 'https://www.generatepasswordto.me/en',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Guides',
          item: 'https://www.generatepasswordto.me/en/guides',
        },
      ],
    });
  });

  it('does not duplicate BreadcrumbList from the global layout data', () => {
    const types = buildHomeJsonLdScripts('en').map((script) => script.payload['@type']);
    expect(types).not.toContain('BreadcrumbList');
    expect(types).toContain('Organization');
  });

  it('uses a square logo URL for Organization schema', () => {
    const organization = buildHomeJsonLdScripts('en').find(
      (script) => script.payload['@type'] === 'Organization',
    )?.payload;
    expect(organization?.logo).toBe(SITE_LOGO_URL);
    expect(String(organization?.logo)).toMatch(/logo|android-chrome-512x512/);
  });
});

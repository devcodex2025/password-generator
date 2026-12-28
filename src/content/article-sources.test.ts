import { describe, expect, it } from 'vitest';
import { ARTICLE_CATALOG } from './articles';
import { ARTICLE_SOURCES, getArticleSources } from './article-sources';

describe('authoritative guide sources', () => {
  it('covers every catalog guide in English and Ukrainian', () => {
    const slugs = ARTICLE_CATALOG.map((article) => article.slug);
    expect(Object.keys(ARTICLE_SOURCES).sort()).toEqual([...slugs].sort());
    for (const slug of slugs) {
      expect(ARTICLE_SOURCES[slug].en.length, `${slug} en`).toBeGreaterThanOrEqual(3);
      expect(ARTICLE_SOURCES[slug].uk.length, `${slug} uk`).toBeGreaterThanOrEqual(3);
    }
  });

  it('uses unique, stable https URLs with non-empty titles', () => {
    for (const [slug, locales] of Object.entries(ARTICLE_SOURCES)) {
      for (const [locale, sources] of Object.entries(locales)) {
        const urls = sources.map((source) => source.url);
        expect(new Set(urls).size, `${slug} ${locale} duplicate URLs`).toBe(urls.length);
        for (const source of sources) {
          expect(source.title.trim().length, `${slug} ${locale} empty title`).toBeGreaterThan(0);
          const parsed = new URL(source.url);
          expect(parsed.protocol, `${slug} ${locale} ${source.url}`).toBe('https:');
          expect(parsed.hostname).not.toMatch(/^(localhost|127\.)/);
        }
      }
    }
  });

  it('returns Ukrainian for uk and the legacy ua alias, English as fallback', () => {
    const slug = 'how-to-create-strong-passwords';
    expect(getArticleSources(slug, 'uk')).toEqual(ARTICLE_SOURCES[slug].uk);
    expect(getArticleSources(slug, 'ua')).toEqual(ARTICLE_SOURCES[slug].uk);
    expect(getArticleSources(slug, 'uk-UA')).toEqual(ARTICLE_SOURCES[slug].uk);
    expect(getArticleSources(slug, 'es')).toEqual(ARTICLE_SOURCES[slug].en);
    expect(getArticleSources('unknown-slug', 'en')).toEqual([]);
  });
});

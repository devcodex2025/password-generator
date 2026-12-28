import { describe, expect, it } from 'vitest';
import { ABOUT_COPY } from '@/lib/about-i18n';
import { CONTACT_COPY } from '@/lib/contact-i18n';
import { getStaticPageCopy } from '@/lib/static-pages-i18n';
import { getLegalMetaDescription } from '@/lib/legal-meta';
import { getStatsMeta } from '@/lib/stats-meta-i18n';
import { GUIDES_META_I18N } from '@/lib/guides-meta-i18n';
import { getAffiliateStrings } from '@/components/affiliate/affiliate-i18n';
import { buildHomeMetadata, OG_LOCALE_MAP } from '@/lib/home-metadata';
import { ARTICLE_CATALOG, getArticleContentLocale, getLocalizedArticle } from '@/content/articles';

const LOCALES = ['en', 'uk', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'pl', 'vi'] as const;
const CJK_LOCALES = new Set(['zh', 'ja']);

type MetadataEntry = {
  url: string;
  locale: string;
  title: string;
  description: string;
};

function collectMetadata(): MetadataEntry[] {
  const entries: MetadataEntry[] = [];

  for (const locale of LOCALES) {
    const home = buildHomeMetadata(locale);
    const staticCopy = getStaticPageCopy(locale);
    const stats = getStatsMeta(locale);
    const managers = getAffiliateStrings(locale);
    const guides = GUIDES_META_I18N[locale] ?? GUIDES_META_I18N.en;

    entries.push(
      {
        url: `/${locale}`,
        locale,
        title: String(home.title),
        description: String(home.description),
      },
      {
        url: `/${locale}/about`,
        locale,
        title: (ABOUT_COPY[locale] ?? ABOUT_COPY.en).title,
        description: (ABOUT_COPY[locale] ?? ABOUT_COPY.en).metaDescription,
      },
      {
        url: `/${locale}/contact`,
        locale,
        title: staticCopy.contactMetaTitle,
        description: (CONTACT_COPY[locale] ?? CONTACT_COPY.en).metaDescription,
      },
      {
        url: `/${locale}/privacy-policy`,
        locale,
        title: staticCopy.privacyPolicy,
        description: getLegalMetaDescription(locale, 'privacy'),
      },
      {
        url: `/${locale}/terms-of-service`,
        locale,
        title: staticCopy.termsOfService,
        description: getLegalMetaDescription(locale, 'terms'),
      },
      {
        url: `/${locale}/password-statistics-2026`,
        locale,
        title: stats.title,
        description: stats.description,
      },
      {
        url: `/${locale}/best-password-managers-2026`,
        locale,
        title: managers.pageTitle,
        description: managers.pageDescription,
      },
      {
        url: `/${locale}/guides`,
        locale,
        title: guides.title,
        description: guides.description,
      },
    );

    for (const article of ARTICLE_CATALOG) {
      if (!getArticleContentLocale(article, locale)) continue;
      const content = getLocalizedArticle(article, locale);
      entries.push({
        url: `/${locale}/guides/${article.slug}`,
        locale,
        title: content.seoTitle,
        description: content.seoDescription,
      });
    }
  }

  return entries;
}

const metadata = collectMetadata();

describe('SEO metadata across all localized URLs', () => {
  it('covers all 240 sitemap URLs', () => {
    expect(metadata).toHaveLength(240);
    expect(new Set(metadata.map((entry) => entry.url)).size).toBe(240);
  });

  it('keeps every title within 60 characters', () => {
    const tooLong = metadata
      .filter((entry) => entry.title.length > 60)
      .map((entry) => `${entry.url} (${entry.title.length}): ${entry.title}`);
    expect(tooLong).toEqual([]);
  });

  it('keeps every description within locale limits', () => {
    const invalid = metadata
      .filter((entry) => {
        const cjk = CJK_LOCALES.has(entry.locale);
        const min = cjk ? 70 : 120;
        const max = cjk ? 90 : 160;
        return entry.description.length < min || entry.description.length > max;
      })
      .map((entry) => `${entry.url} (${entry.description.length}): ${entry.description}`);
    expect(invalid).toEqual([]);
  });

  it('has no duplicate titles or descriptions across locales', () => {
    const duplicateTitles = [...metadata.reduce((map, entry) => {
      map.set(entry.title, [...(map.get(entry.title) ?? []), entry.url]);
      return map;
    }, new Map<string, string[]>())].filter(([, urls]) => urls.length > 1);
    const duplicateDescriptions = [...metadata.reduce((map, entry) => {
      map.set(entry.description, [...(map.get(entry.description) ?? []), entry.url]);
      return map;
    }, new Map<string, string[]>())].filter(([, urls]) => urls.length > 1);

    expect(duplicateTitles).toEqual([]);
    expect(duplicateDescriptions).toEqual([]);
  });

  it('keeps OG locale codes valid', () => {
    expect(OG_LOCALE_MAP.zh).toBe('zh_CN');
    expect(OG_LOCALE_MAP.ja).toBe('ja_JP');
  });
});

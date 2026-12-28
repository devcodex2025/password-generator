import type { Metadata } from 'next';
import { ARTICLE_CATALOG, SUPPORTED_CONTENT_LANGUAGES, getArticleContentLocale } from '@/content/articles';
import { normalizeLocale } from '@/lib/locale-normalize';

const baseUrl = 'https://www.generatepasswordto.me';
const hreflangMap: Record<string, string> = { uk: 'uk' };

export interface GuideMetadataInput {
  slug: string;
  locale: string;
  guide: {
    locale: string;
    seoTitle: string;
    seoDescription: string;
    keywords: string[];
  };
}

export function buildGuideMetadata({ slug, locale, guide }: GuideMetadataInput): Metadata {
  const catalogEntry = ARTICLE_CATALOG.find((article) => article.slug === slug);
  const catalogHasLocale = catalogEntry ? Boolean(getArticleContentLocale(catalogEntry, locale)) : true;
  const requestedLocale = normalizeLocale(locale);
  const servedLocale = normalizeLocale(guide.locale);
  const hasLocale = catalogHasLocale && servedLocale === requestedLocale;
  const isFallbackLocale = !hasLocale;
  const canonical = isFallbackLocale
    ? `${baseUrl}/en/guides/${slug}`
    : `${baseUrl}/${locale}/guides/${slug}`;

  const alternateLocales = catalogEntry
    ? SUPPORTED_CONTENT_LANGUAGES.filter((lang) => Boolean(getArticleContentLocale(catalogEntry, lang)))
    : SUPPORTED_CONTENT_LANGUAGES;

  return {
    title: guide.seoTitle,
    description: guide.seoDescription,
    keywords: guide.keywords,
    alternates: {
      canonical,
      languages: {
        ...Object.fromEntries(
          alternateLocales.map((lang) => [
            hreflangMap[lang] || lang,
            `${baseUrl}/${lang}/guides/${slug}`,
          ]),
        ),
        'x-default': `${baseUrl}/en/guides/${slug}`,
      },
    },
    openGraph: {
      title: guide.seoTitle,
      description: guide.seoDescription,
      url: canonical,
      siteName: 'generatepasswordto.me',
      type: 'article',
      // Explicit size and type: a route handler (unlike the opengraph-image file convention)
      // does not add og:image:width/height/type on its own.
      images: [
        {
          url: `${baseUrl}/${locale}/guides/${slug}/opengraph-image`,
          width: 1200,
          height: 630,
          type: 'image/png',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: guide.seoTitle,
      description: guide.seoDescription,
      images: [`${baseUrl}/${locale}/guides/${slug}/opengraph-image`],
    },
    robots: {
      index: !isFallbackLocale,
      follow: true,
      googleBot: {
        index: !isFallbackLocale,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

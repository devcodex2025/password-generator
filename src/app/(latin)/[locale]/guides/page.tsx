import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { getCachedGuides } from '@/lib/cached-content';
import { homeHref } from '@/lib/locale-links';
import { GUIDES_META_I18N } from '@/lib/guides-meta-i18n';
import { buildBreadcrumbJsonLd } from '@/lib/structured-data';
import { getGuideCategoryLabel, getGuidesUiLabels } from '@/lib/guides-i18n';
import { formatGuideDate, getGuidesUiCopy } from '@/lib/guides-ui';
import { getStatisticsLinkCopy, hasStatisticsPage } from '@/lib/statistics-link';
import { ARTICLE_CATALOG, SUPPORTED_CONTENT_LANGUAGES, getArticleContentLocale } from '@/content/articles';
import LocalizedPageShell from '@/components/LocalizedPageShell';
import Breadcrumbs from '@/components/Breadcrumbs';
import GuideReadButton from '@/components/GuideReadButton';
import NordPassAffiliatePromo from '@/components/affiliate/NordPassAffiliatePromo';

const baseUrl = 'https://www.generatepasswordto.me';
const hreflangMap: Record<string, string> = { uk: 'uk' };
export const runtime = 'nodejs';
export const revalidate = 3600;



export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  // The index only lists guides with a reviewed translation for this locale,
  // so it is indexable as soon as at least one localized guide exists. An
  // English-only guide must not make the whole localized hub look untranslated.
  const hasLocaleGuides = ARTICLE_CATALOG.some((article) => Boolean(getArticleContentLocale(article, locale)));
  const isFallbackLocale = !hasLocaleGuides;
  const canonical = isFallbackLocale ? `${baseUrl}/en/guides` : `${baseUrl}/${locale}/guides`;
  const meta = GUIDES_META_I18N[locale] || GUIDES_META_I18N.en;
  const localesWithGuides = SUPPORTED_CONTENT_LANGUAGES.filter((lang) =>
    ARTICLE_CATALOG.some((article) => Boolean(getArticleContentLocale(article, lang))),
  );

  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical,
      languages: {
        ...Object.fromEntries(
          localesWithGuides.map((lang) => [
            hreflangMap[lang] || lang,
            `${baseUrl}/${lang}/guides`,
          ])
        ),
        'x-default': `${baseUrl}/en/guides`,
      },
    },
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: canonical,
      siteName: 'generatepasswordto.me',
      type: 'website',
      images: [
        {
          url: `${baseUrl}/images/generate-password-preview.png`,
          width: 1200,
          height: 630,
          alt: 'Password Security Guides',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: meta.title,
      description: meta.description,
      images: [`${baseUrl}/images/generate-password-preview.png`],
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

export default async function GuidesIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const labels = getGuidesUiLabels(locale);
  const uiCopy = getGuidesUiCopy(locale);
  const guides = await getCachedGuides(locale);
  const canonical = `${baseUrl}/${locale}/guides`;
  const meta = GUIDES_META_I18N[locale] || GUIDES_META_I18N.en;

  const collectionPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: meta.title,
    description: meta.description,
    url: canonical,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: guides.length,
      itemListElement: guides.map((guide, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: guide.title,
        description: guide.excerpt,
        url: `${baseUrl}/${locale}/guides/${guide.slug}`,
        image: guide.image.startsWith('http') ? guide.image : `${baseUrl}${guide.image}`,
        dateModified: guide.updatedAt,
      })),
    },
  };

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: labels.home, item: `${baseUrl}/${locale}` },
    { name: labels.guides, item: canonical },
  ]);

  return (
    <LocalizedPageShell locale={locale}>
      <script
        id="guides-breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        id="guides-collection-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionPageSchema) }}
      />
      <section className="max-w-6xl mx-auto px-4 py-10">
        <Breadcrumbs
          language={locale}
          items={[
            { label: labels.home, href: homeHref(locale) },
            { label: labels.guides },
          ]}
        />
        <h1 className="mt-4 text-3xl md:text-4xl font-bold text-[#071016] dark:text-[#e0e0e0]">{labels.guidesTitle}</h1>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
          {guides.map((guide, index) => {
            return (
              <article
                key={guide.slug}
                className="group overflow-hidden rounded-24 border border-[#E5F6FF] dark:border-[#374151] bg-white dark:bg-[#171717] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_35px_-20px_rgba(42,78,99,0.65)] hover:border-[#c7eefe] dark:hover:border-[#4b5563]"
              >
                <Link href={`/${locale}/guides/${guide.slug}`} className="block">
                  <div className="relative w-full overflow-hidden aspect-[16/7] bg-[#E5F6FF] dark:bg-[#111827]">
                    <Image
                      src={guide.image}
                      alt={`${guide.title}: ${getGuideCategoryLabel(locale, guide.category)}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      priority={index < 2}
                      fetchPriority={index < 2 ? 'high' : 'auto'}
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                </Link>
                <div className="p-4">
                  <div className="guide-category-label mt-3 text-xs uppercase tracking-wide text-[#2A4E63] dark:text-[#9ca3af]">
                    {getGuideCategoryLabel(locale, guide.category)}
                  </div>
                  <h2 className="mt-1.5 text-lg font-semibold text-[#071016] dark:text-[#e0e0e0]">
                    <Link
                      href={`/${locale}/guides/${guide.slug}`}
                      className="rounded-sm !text-[#071016] dark:!text-[#e0e0e0] transition-all duration-200 hover:!text-[#2A4E63] dark:hover:!text-[#d7f2ff] hover:underline underline-offset-4 decoration-2"
                    >
                      {guide.title}
                    </Link>
                  </h2>
                  <p className="mt-2 text-sm text-[#374151] dark:text-[#c7c7c7] line-clamp-2">{guide.excerpt}</p>
                  <div className="mt-3 flex items-center justify-between text-xs text-[#2A4E63] dark:text-[#9ca3af]">
                    <span>{uiCopy.minRead(guide.readingMinutes)}</span>
                    <span>{uiCopy.updatedLabel}: {formatGuideDate(locale, guide.updatedAt)}</span>
                  </div>
                  <GuideReadButton
                    href={`/${locale}/guides/${guide.slug}`}
                    label={labels.readGuide}
                    loadingLabel={uiCopy.loadingLabel}
                  />
                </div>
              </article>
            );
          })}
        </div>

        {/* Data page: only locales that actually publish it get a link, so no 404 anchors. */}
        {hasStatisticsPage(locale) && (
          <aside className="mt-8 rounded-24 border border-[#E5F6FF] dark:border-[#374151] bg-[#F7FCFF] dark:bg-[#111827] p-6">
            <h2 className="text-xl font-semibold text-[#071016] dark:text-[#e0e0e0]">
              {getStatisticsLinkCopy(locale).heading}
            </h2>
            <p className="mt-2 text-sm text-[#374151] dark:text-[#c7c7c7]">
              {getStatisticsLinkCopy(locale).description}
            </p>
            <Link
              href={`/${locale}/password-statistics-2026`}
              className="mt-4 inline-flex items-center rounded-lg bg-[#2A4E63] px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#1d3a4a] dark:bg-[#38beff] dark:text-[#071016] dark:hover:bg-[#7dd3fc]"
            >
              {getStatisticsLinkCopy(locale).label}
            </Link>
          </aside>
        )}

        {/* Affiliate recommendation */}
        <NordPassAffiliatePromo
          locale={locale}
          className="mt-8"
          placement="guides-index"
        />
      </section>
    </LocalizedPageShell>
  );
}


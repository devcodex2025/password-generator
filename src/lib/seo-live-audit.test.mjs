import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SITE_ORIGIN,
  auditPage,
  extractSitemapUrls,
  parsePageSignals,
} from '../../scripts/lib/seo-live-audit-core.mjs';

const DESCRIPTION_EN =
  'Generate strong random passwords locally in your browser with customizable length, symbols, and character options for free.';

function jsonLdScripts(types, extra = {}) {
  return types
    .map((type) => {
      const payload = { '@context': 'https://schema.org', '@type': type, ...(extra[type] || {}) };
      return `<script type="application/ld+json">${JSON.stringify(payload)}</script>`;
    })
    .join('');
}

function buildHtml({
  pathname = '/en',
  locale = 'en',
  title = 'About GeneratePasswordTo',
  description = DESCRIPTION_EN,
  robots = 'index, follow',
  canonical = `${SITE_ORIGIN}${pathname}`,
  alternates,
  ogImage = `${SITE_ORIGIN}/images/generate-password-preview.png`,
  twitterCard = 'summary_large_image',
  twitterTitle = title,
  twitterDescription = description,
  htmlLang = locale,
  jsonLd = jsonLdScripts(['Organization'], { Organization: { logo: `${SITE_ORIGIN}/android-chrome-512x512.png` } }),
} = {}) {
  const altTags = (
    alternates || [
      { hreflang: locale, href: `${SITE_ORIGIN}${pathname}` },
      { hreflang: 'en', href: `${SITE_ORIGIN}/en/about` },
      { hreflang: 'x-default', href: `${SITE_ORIGIN}/en/about` },
    ]
  )
    .map((alt) => `<link rel="alternate" hreflang="${alt.hreflang}" href="${alt.href}" />`)
    .join('');
  return `<!doctype html><html lang="${htmlLang}"><head>
<title>${title}</title>
<meta name="description" content="${description}" />
<meta name="robots" content="${robots}" />
<link rel="canonical" href="${canonical}" />
${altTags}
<meta property="og:image" content="${ogImage}" />
<meta name="twitter:card" content="${twitterCard}" />
<meta name="twitter:title" content="${twitterTitle}" />
<meta name="twitter:description" content="${twitterDescription}" />
${jsonLd}
</head><body></body></html>`;
}

function audit(html, overrides = {}) {
  const pathname = overrides.pathname || '/en';
  return auditPage({
    pathname,
    status: 200,
    html,
    siteOrigin: SITE_ORIGIN,
    imageResults: {
      [`${SITE_ORIGIN}/images/generate-password-preview.png`]: { status: 200, contentType: 'image/png' },
    },
    ...overrides,
  });
}

test('valid page produces no issues', () => {
  const report = audit(buildHtml());
  assert.deepEqual(report.issues, []);
});

test('detects noindex robots meta', () => {
  const report = audit(buildHtml({ robots: 'noindex, follow' }));
  assert.ok(report.issues.some((issue) => issue.includes('noindex')));
});

test('detects canonical mismatch', () => {
  const report = audit(buildHtml({ canonical: `${SITE_ORIGIN}/en/contact` }));
  assert.ok(report.issues.some((issue) => issue.includes('canonical path')));
});

test('detects duplicate BreadcrumbList JSON-LD', () => {
  const jsonLd = jsonLdScripts(
    ['BreadcrumbList', 'BreadcrumbList'],
    { BreadcrumbList: { itemListElement: [] } },
  );
  const report = audit(buildHtml({ jsonLd }));
  assert.ok(report.issues.some((issue) => issue.includes('BreadcrumbList count 2')));
});

test('detects title longer than 60 characters', () => {
  const report = audit(buildHtml({ title: 'A'.repeat(61), twitterTitle: 'A'.repeat(61) }));
  assert.ok(report.issues.some((issue) => issue.includes('title too long')));
});

test('detects description outside length bounds', () => {
  const short = audit(buildHtml({ description: 'Too short', twitterDescription: 'Too short' }));
  assert.ok(short.issues.some((issue) => issue.includes('description length')));

  const longDescription = `${'B'.repeat(161)}`;
  const long = audit(buildHtml({ description: longDescription, twitterDescription: longDescription }));
  assert.ok(long.issues.some((issue) => issue.includes('description length')));
});

test('detects missing og:image', () => {
  const html = buildHtml().replace(/<meta property="og:image"[^>]*>/, '');
  const report = audit(html);
  assert.ok(report.issues.some((issue) => issue.includes('missing og:image')));
});

test('detects broken og:image response', () => {
  const report = audit(buildHtml(), {
    imageResults: {
      [`${SITE_ORIGIN}/images/generate-password-preview.png`]: { status: 404, contentType: 'text/html' },
    },
  });
  assert.ok(report.issues.some((issue) => issue.includes('og:image HTTP 404')));
});

test('detects html lang mismatch and non-200 status', () => {
  const report = audit(buildHtml({ htmlLang: 'en' }), { pathname: '/uk/about', status: 500 });
  assert.ok(report.issues.some((issue) => issue.includes('HTTP status 500')));
  assert.ok(report.issues.some((issue) => issue.includes('html lang')));
});

test('parses sitemap locations', () => {
  const xml = `<urlset><url><loc>https://www.generatepasswordto.me/en/about</loc></url><url><loc>https://www.generatepasswordto.me/uk/about</loc></url></urlset>`;
  assert.deepEqual(extractSitemapUrls(xml), [
    'https://www.generatepasswordto.me/en/about',
    'https://www.generatepasswordto.me/uk/about',
  ]);
});

test('parses JSON-LD signals', () => {
  const signals = parsePageSignals(buildHtml());
  assert.equal(signals.title, 'About GeneratePasswordTo');
  assert.equal(signals.canonicals[0], `${SITE_ORIGIN}/en`);
  assert.ok(signals.topTypes.includes('Organization'));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SITE_ORIGIN,
  auditPage,
  descriptionQualityIssues,
  extractSitemapUrls,
  parsePageSignals,
  titleQualityIssues,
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

test('detects malformed, truncated, and duplicated descriptions', () => {
  const v40 = 'PCI DSS v4. 0 password requirements explained for teams with minimum length, MFA, and rotation guidance.';
  assert.ok(descriptionQualityIssues(v40).some((issue) => issue.includes('v4. 0')));

  const comma = `${DESCRIPTION_EN} Extra text ending with comma,`;
  assert.ok(descriptionQualityIssues(comma).some((issue) => issue.includes('comma')));

  const dangling = 'Generate strong random passwords locally in your browser with length options and symbols for free to.';
  assert.ok(descriptionQualityIssues(dangling).some((issue) => issue.includes('dangling word')));

  const duplicate =
    'Generate strong random passwords locally in your browser with length options and symbols for free. ' +
    'Generate strong random passwords locally in your browser with length options and symbols for free.';
  assert.ok(descriptionQualityIssues(duplicate).some((issue) => issue.includes('duplicate sentences')));

  const ukDangling =
    'Створюйте надійні випадкові паролі та парольні фрази за стандартом NIST 800-63B у браузері без реєстрації та без надсилання даних для.';
  assert.ok(descriptionQualityIssues(ukDangling).some((issue) => issue.includes('dangling word')));
});

test('detects CJK title width and dangling title endings', () => {
  const wide = 'パスワード生成ツール：無料・安全・ブラウザ内で作成するための完全ガイド';
  assert.ok(titleQualityIssues(wide, 'ja').some((issue) => issue.includes('visual width')));

  const dangling = 'Przewodnik po bezpiecznym generatorze haseł: jak działa i';
  assert.ok(titleQualityIssues(dangling, 'pl').some((issue) => issue.includes('dangling word')));

  const comma = 'Password Generator for Strong Passwords,';
  assert.ok(titleQualityIssues(comma, 'en').some((issue) => issue.includes('comma')));
});

/**
 * Pure HTML/SEO audit helpers for scripts/seo-live-audit.mjs.
 * No network access here so the rules can be unit-tested offline.
 */

export const SUPPORTED_LOCALES = ['en', 'uk', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'pl', 'vi'];
export const CJK_LOCALES = new Set(['zh', 'ja']);
export const CJK_TITLE_MAX_WIDTH = 50;
export const SITE_ORIGIN = 'https://www.generatepasswordto.me';

export function visualWidth(value) {
  let width = 0;
  for (const char of String(value ?? '')) {
    const codePoint = char.codePointAt(0) ?? 0;
    const isWide =
      (codePoint >= 0x1100 && codePoint <= 0x115f) ||
      codePoint === 0x2329 ||
      codePoint === 0x232a ||
      (codePoint >= 0x2e80 && codePoint <= 0xa4cf && codePoint !== 0x303f) ||
      (codePoint >= 0xac00 && codePoint <= 0xd7a3) ||
      (codePoint >= 0xf900 && codePoint <= 0xfaff) ||
      (codePoint >= 0xfe10 && codePoint <= 0xfe19) ||
      (codePoint >= 0xfe30 && codePoint <= 0xfe6f) ||
      (codePoint >= 0xff00 && codePoint <= 0xff60) ||
      (codePoint >= 0xffe0 && codePoint <= 0xffe6) ||
      (codePoint >= 0x1f300 && codePoint <= 0x1f64f) ||
      (codePoint >= 0x1f900 && codePoint <= 0x1f9ff) ||
      (codePoint >= 0x20000 && codePoint <= 0x3fffd);
    width += isWide ? 2 : 1;
  }
  return width;
}

const DANGLING_LAST_WORDS = new Set([
  'a', 'an', 'the', 'to', 'of', 'for', 'and', 'or', 'with', 'without', 'in', 'on', 'at', 'by',
  'from', 'as', 'et', 'un', 'une', 'des', 'du', 'de', 'la', 'le', 'les', 'pour', 'und', 'der',
  'die', 'das', 'mit', 'für', 'y', 'o', 'para', 'con', 'per', 'e', 'il', 'lo', 'di', 'da',
  'и', 'в', 'на', 'для', 'та', 'і', 'й', 'що', 'як', 'з', 'у', 'до', 'від', 'без', 'i', 'w',
  'z', 'na', 'do', 'od', 'po', 'przez', 'oraz', 'lub', 'jak', 'że', 'się', 'của', 'và', 'cho',
  'với', 'trong', 'để', 'tạo',
]);

export function descriptionQualityIssues(description) {
  const text = String(description ?? '').trim();
  if (!text) return ['empty description'];
  const issues = [];

  if (/v4\.\s+0/i.test(text)) issues.push('contains "v4. 0" instead of "v4.0"');
  if (/[,;:،、]\s*$/.test(text)) issues.push('ends with comma or clause punctuation');

  const hasSentenceEnd = /[.!?。！？…]["\'»”’)\]]?$/.test(text);
  if (!hasSentenceEnd) issues.push('ends without sentence punctuation');

  const withoutTerminal = text.replace(/[.!?。！？…"'»”’)\]]+$/u, '').trim();
  const lastWord = withoutTerminal.split(/[\s,;:،、]+/u).filter(Boolean).pop() || '';
  if (DANGLING_LAST_WORDS.has(lastWord.toLowerCase())) {
    issues.push(`ends with dangling word "${lastWord}"`);
  }

  const sentences = text
    .split(/(?<=[.!?])\s+|(?<=[。！？])/u)
    .map((sentence) => sentence.trim().replace(/[.!?。！？…]+$/u, '').toLowerCase())
    .filter(Boolean);
  if (new Set(sentences).size < sentences.length) issues.push('contains duplicate sentences');

  return issues;
}

export function titleQualityIssues(title, locale) {
  const text = String(title ?? '').trim();
  if (!text) return ['empty title'];
  const issues = [];
  if (CJK_LOCALES.has(locale)) {
    const width = visualWidth(text);
    if (width > CJK_TITLE_MAX_WIDTH) {
      issues.push(`title visual width ${width} > ${CJK_TITLE_MAX_WIDTH} for ${locale}`);
    }
  } else if (text.length > 60) {
    issues.push(`title too long (${text.length} chars)`);
  }
  if (/[,;:，、]\s*$/.test(text)) issues.push('title ends with comma or clause punctuation');
  const withoutTerminal = text.replace(/[.!?。！？…"'»”’)\]]+$/u, '').trim();
  const lastWord = withoutTerminal.split(/[\s,;:،、]+/u).filter(Boolean).pop() || '';
  if (DANGLING_LAST_WORDS.has(lastWord.toLowerCase())) {
    issues.push(`title ends with dangling word "${lastWord}"`);
  }
  return issues;
}

export function decodeHtmlEntities(value) {
  return String(value ?? '')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}

export function parseAttributes(tag) {
  const attrs = {};
  const body = String(tag).replace(/^<\s*[a-zA-Z0-9:-]+/, '').replace(/\/?\s*>$/, '');
  const pattern = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match;
  while ((match = pattern.exec(body)) !== null) {
    const name = match[1].toLowerCase();
    const raw = match[2] ?? match[3] ?? match[4] ?? '';
    attrs[name] = decodeHtmlEntities(raw);
  }
  return attrs;
}

function readMetaMap(html) {
  const byName = new Map();
  const byProperty = new Map();
  const all = [];
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = parseAttributes(match[0]);
    if (!attrs.content && attrs.content !== '') continue;
    all.push(attrs);
    if (attrs.name) {
      const key = attrs.name.toLowerCase();
      if (!byName.has(key)) byName.set(key, attrs.content);
    }
    if (attrs.property) {
      const key = attrs.property.toLowerCase();
      if (!byProperty.has(key)) byProperty.set(key, attrs.content);
    }
  }
  return { byName, byProperty, all };
}

function readLinks(html) {
  const links = [];
  for (const match of html.matchAll(/<link\b[^>]*>/gi)) {
    const attrs = parseAttributes(match[0]);
    links.push(attrs);
  }
  return links;
}

export function localeFromPathname(pathname) {
  const first = String(pathname || '').split('/').filter(Boolean)[0];
  return first && SUPPORTED_LOCALES.includes(first) ? first : null;
}

export function descriptionBounds(locale) {
  return CJK_LOCALES.has(locale) ? { min: 70, max: 90 } : { min: 120, max: 160 };
}

export function expectedBreadcrumbCount(pathname) {
  const segments = String(pathname || '').split('/').filter(Boolean);
  const rest = segments.length > 0 && SUPPORTED_LOCALES.includes(segments[0]) ? segments.slice(1) : segments;
  return rest.length === 0 ? 0 : 1;
}

function flattenJsonLd(value, out = []) {
  if (Array.isArray(value)) {
    for (const item of value) flattenJsonLd(item, out);
    return out;
  }
  if (value && typeof value === 'object') {
    out.push(value);
    for (const child of Object.values(value)) flattenJsonLd(child, out);
  }
  return out;
}

export function parsePageSignals(html) {
  const source = String(html ?? '');
  const titleMatch = source.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1]).replace(/\s+/g, ' ').trim() : null;

  const { byName, byProperty, all: metaTags } = readMetaMap(source);
  const links = readLinks(source);

  const htmlTagMatch = source.match(/<html\b[^>]*>/i);
  const htmlLang = htmlTagMatch ? parseAttributes(htmlTagMatch[0]).lang || null : null;

  const canonicals = links
    .filter((link) => (link.rel || '').toLowerCase().split(/\s+/).includes('canonical'))
    .map((link) => link.href)
    .filter(Boolean);

  const alternates = links
    .filter((link) => (link.rel || '').toLowerCase().split(/\s+/).includes('alternate') && link.hreflang)
    .map((link) => ({ hreflang: link.hreflang.toLowerCase(), href: link.href || '' }));

  const robots = metaTags
    .filter((tag) => ['robots', 'googlebot', 'bingbot'].includes((tag.name || '').toLowerCase()))
    .map((tag) => ({ name: (tag.name || '').toLowerCase(), content: tag.content || '' }));

  const jsonLdScripts = [];
  for (const match of source.matchAll(/<script\b[^>]*\btype\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    jsonLdScripts.push(match[1]);
  }

  const payloads = [];
  const jsonLdErrors = [];
  for (let index = 0; index < jsonLdScripts.length; index += 1) {
    const raw = decodeHtmlEntities(jsonLdScripts[index]).trim();
    if (!raw) {
      jsonLdErrors.push(`empty JSON-LD block #${index + 1}`);
      continue;
    }
    try {
      payloads.push(JSON.parse(raw));
    } catch (error) {
      jsonLdErrors.push(`invalid JSON-LD block #${index + 1}: ${error.message}`);
    }
  }

  const nodes = payloads.flatMap((payload) => flattenJsonLd(payload));
  const types = nodes
    .flatMap((node) => (Array.isArray(node['@type']) ? node['@type'] : node['@type'] ? [node['@type']] : []))
    .map((type) => String(type));
  const topTypes = payloads.flatMap((payload) => {
    const items = Array.isArray(payload) ? payload : [payload];
    return items.flatMap((item) => {
      if (!item || typeof item !== 'object') return [];
      return Array.isArray(item['@type']) ? item['@type'] : item['@type'] ? [item['@type']] : [];
    });
  });

  const contextErrors = [];
  const payloadItems = payloads.flatMap((payload) => (Array.isArray(payload) ? payload : [payload]));
  for (const item of payloadItems) {
    if (!item || typeof item !== 'object') {
      contextErrors.push('JSON-LD payload is not an object');
      continue;
    }
    const context = item['@context'];
    const contextOk =
      (typeof context === 'string' && context.includes('schema.org')) ||
      (Array.isArray(context) && context.some((entry) => typeof entry === 'string' && entry.includes('schema.org')));
    if (!contextOk) contextErrors.push('JSON-LD missing schema.org @context');
    if (!item['@type']) contextErrors.push('JSON-LD missing @type');
  }

  const breadcrumbCount = nodes.filter((node) => {
    const nodeTypes = Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
    return nodeTypes.includes('BreadcrumbList');
  }).length;

  return {
    title,
    description: byName.get('description') ?? null,
    robots,
    htmlLang,
    canonicals,
    alternates,
    ogImage: byProperty.get('og:image') ?? null,
    twitterCard: byName.get('twitter:card') ?? null,
    twitterTitle: byName.get('twitter:title') ?? null,
    twitterDescription: byName.get('twitter:description') ?? null,
    jsonLdScripts,
    payloads,
    jsonLdErrors,
    contextErrors,
    types,
    topTypes,
    breadcrumbCount,
    organizationLogos: nodes
      .filter((node) => {
        const nodeTypes = Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
        return nodeTypes.includes('Organization');
      })
      .flatMap((node) => {
        if (!node.logo) return [];
        if (typeof node.logo === 'string') return [node.logo];
        if (typeof node.logo === 'object' && node.logo.url) return [node.logo.url];
        return [];
      }),
  };
}

function normalizedPath(value, origin = SITE_ORIGIN) {
  try {
    return new URL(value, origin);
  } catch {
    return null;
  }
}

export function auditPage({
  pathname,
  status = 200,
  html = '',
  siteOrigin = SITE_ORIGIN,
  imageResults,
  pageSignalsByPath,
} = {}) {
  const issues = [];
  const signals = parsePageSignals(html);
  const locale = localeFromPathname(pathname);
  const expectedOrigin = new URL(siteOrigin).origin;

  if (!locale) issues.push(`pathname has no supported locale: ${pathname}`);
  if (status !== 200) issues.push(`HTTP status ${status}`);

  if (!signals.title) issues.push('missing <title>');
  else {
    if (signals.title.length < 1) issues.push('empty <title>');
    if (locale) issues.push(...titleQualityIssues(signals.title, locale));
    else if (signals.title.length > 60) issues.push(`title too long (${signals.title.length} chars)`);
  }

  if (locale) {
    const bounds = descriptionBounds(locale);
    if (!signals.description) {
      issues.push('missing meta description');
    } else {
      if (signals.description.length < bounds.min || signals.description.length > bounds.max) {
        issues.push(
          `description length ${signals.description.length} outside ${bounds.min}-${bounds.max} for ${locale}`,
        );
      }
      for (const problem of descriptionQualityIssues(signals.description)) {
        issues.push(`description ${problem}`);
      }
    }
  }

  for (const robot of signals.robots) {
    const tokens = robot.content.toLowerCase().split(/[\s,]+/).filter(Boolean);
    if (tokens.includes('noindex') || tokens.includes('none')) {
      issues.push(`noindex in meta ${robot.name}: ${robot.content}`);
    }
  }

  if (!signals.htmlLang) {
    issues.push('missing <html lang>');
  } else if (locale) {
    const lang = signals.htmlLang.toLowerCase();
    if (!(lang === locale || lang.startsWith(`${locale}-`) || lang.startsWith(`${locale}_`))) {
      issues.push(`html lang "${signals.htmlLang}" does not match locale "${locale}"`);
    }
  }

  if (signals.canonicals.length === 0) {
    issues.push('missing canonical link');
  } else {
    if (signals.canonicals.length > 1) issues.push(`multiple canonical links (${signals.canonicals.length})`);
    const canonicalUrl = normalizedPath(signals.canonicals[0], expectedOrigin);
    if (!canonicalUrl) {
      issues.push(`invalid canonical URL: ${signals.canonicals[0]}`);
    } else {
      if (canonicalUrl.origin !== expectedOrigin) {
        issues.push(`canonical origin ${canonicalUrl.origin} != ${expectedOrigin}`);
      }
      if (canonicalUrl.pathname !== pathname) {
        issues.push(`canonical path ${canonicalUrl.pathname} != ${pathname}`);
      }
    }
  }

  if (signals.alternates.length === 0) {
    issues.push('missing hreflang alternates');
  } else if (locale) {
    const selfAlternate = signals.alternates.find((alt) => {
      if (alt.hreflang !== locale) return false;
      const target = normalizedPath(alt.href, expectedOrigin);
      return target && target.origin === expectedOrigin && target.pathname === pathname;
    });
    if (!selfAlternate) issues.push(`missing self hreflang "${locale}"`);

    for (const alt of signals.alternates) {
      if (alt.hreflang !== 'x-default' && !SUPPORTED_LOCALES.includes(alt.hreflang)) {
        issues.push(`unexpected hreflang "${alt.hreflang}"`);
        continue;
      }
      const target = normalizedPath(alt.href, expectedOrigin);
      if (!target) {
        issues.push(`invalid hreflang URL for ${alt.hreflang}: ${alt.href}`);
        continue;
      }
      if (target.origin !== expectedOrigin) {
        issues.push(`hreflang origin mismatch for ${alt.hreflang}: ${alt.href}`);
        continue;
      }
      if (pageSignalsByPath) {
        const targetSignals = pageSignalsByPath[target.pathname];
        if (!targetSignals) {
          issues.push(`hreflang target not in sitemap: ${target.pathname} (${alt.hreflang})`);
          continue;
        }
        if (alt.hreflang !== 'x-default') {
          const reciprocal = targetSignals.alternates.some((back) => {
            if (back.hreflang !== locale) return false;
            const backUrl = normalizedPath(back.href, expectedOrigin);
            return backUrl && backUrl.origin === expectedOrigin && backUrl.pathname === pathname;
          });
          if (!reciprocal) {
            issues.push(`hreflang not reciprocal: ${alt.hreflang} ${target.pathname} does not link back to ${pathname}`);
          }
        }
      }
    }
  }

  if (!signals.ogImage) {
    issues.push('missing og:image');
  } else if (imageResults) {
    const result = imageResults[signals.ogImage];
    if (!result) {
      issues.push(`og:image not checked: ${signals.ogImage}`);
    } else {
      if (result.status !== 200) issues.push(`og:image HTTP ${result.status}: ${signals.ogImage}`);
      if (!String(result.contentType || '').toLowerCase().startsWith('image/')) {
        issues.push(`og:image content-type "${result.contentType}" is not image/*: ${signals.ogImage}`);
      }
    }
  }

  if (!signals.twitterCard) {
    issues.push('missing twitter:card');
  }
  if (signals.title && signals.twitterTitle && signals.twitterTitle !== signals.title) {
    issues.push('twitter:title does not match <title>');
  }
  if (signals.description && signals.twitterDescription && signals.twitterDescription !== signals.description) {
    issues.push('twitter:description does not match meta description');
  }

  for (const error of signals.jsonLdErrors) issues.push(error);
  for (const error of signals.contextErrors) issues.push(error);

  const expectedBreadcrumbs = expectedBreadcrumbCount(pathname);
  if (signals.breadcrumbCount !== expectedBreadcrumbs) {
    issues.push(`BreadcrumbList count ${signals.breadcrumbCount}, expected ${expectedBreadcrumbs}`);
  }

  const segments = String(pathname || '').split('/').filter(Boolean);
  const rest = locale ? segments.slice(1) : segments;
  if (rest[0] === 'guides' && rest.length === 2 && !signals.topTypes.includes('Article')) {
    issues.push('guide page missing Article JSON-LD');
  }
  if (rest[0] === 'password-statistics-2026') {
    const article = signals.payloads.find((payload) => payload && payload['@type'] === 'Article');
    if (!article) issues.push('statistics page missing Article JSON-LD');
    else {
      if (!article.image) issues.push('statistics Article missing image');
      if (!article.mainEntityOfPage) issues.push('statistics Article missing mainEntityOfPage');
    }
  }
  if (rest[0] === 'best-password-managers-2026') {
    const product = signals.payloads.find((payload) => payload && payload['@type'] === 'Product');
    if (!product) issues.push('comparison page missing Product JSON-LD');
    else if (product.image) issues.push('comparison Product should not declare a site-preview image');
  }

  return { pathname, signals, issues };
}

export function extractSitemapUrls(sitemapXml) {
  const urls = [];
  for (const match of String(sitemapXml || '').matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) {
    urls.push(decodeHtmlEntities(match[1]));
  }
  return urls;
}

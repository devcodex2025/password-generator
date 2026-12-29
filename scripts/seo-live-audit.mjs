#!/usr/bin/env node
/**
 * Live SEO regression audit.
 *
 * Reads sitemap.xml (from the target site or an explicit file/URL), fetches
 * every URL plus its og:image, runs the rules in scripts/lib/seo-live-audit-core.mjs
 * and exits non-zero when any regression is found.
 *
 * Usage:
 *   node scripts/seo-live-audit.mjs --base http://localhost:3000
 *   node scripts/seo-live-audit.mjs --base https://www.generatepasswordto.me
 *   node scripts/seo-live-audit.mjs --sitemap ./public/sitemap.xml --base http://localhost:3000
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import {
  SITE_ORIGIN,
  auditPage,
  extractSitemapUrls,
  parsePageSignals,
} from './lib/seo-live-audit-core.mjs';

const DEFAULT_BASE = 'http://localhost:3000';

function parseArgs(argv) {
  const args = { base: DEFAULT_BASE, origin: null, sitemap: null, concurrency: 8, timeoutMs: 15000, json: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--base') args.base = argv[++i];
    else if (arg === '--origin') args.origin = argv[++i];
    else if (arg === '--sitemap') args.sitemap = argv[++i];
    else if (arg === '--concurrency') args.concurrency = Number(argv[++i]) || 8;
    else if (arg === '--timeout') args.timeoutMs = Number(argv[++i]) || 15000;
    else if (arg === '--json') args.json = argv[++i];
    else if (arg === '--help' || arg === '-h') {
      console.log('Usage: node scripts/seo-live-audit.mjs [--base <url>] [--sitemap <url|file>] [--concurrency N] [--json <file>]');
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return args;
}

function normalizeBase(value) {
  return new URL(value).origin;
}

async function loadSitemap(args) {
  if (args.sitemap) {
    if (/^https?:\/\//i.test(args.sitemap)) {
      const response = await fetchWithTimeout(args.sitemap, args.timeoutMs);
      if (!response.ok) throw new Error(`sitemap HTTP ${response.status}: ${args.sitemap}`);
      return response.text();
    }
    const file = path.resolve(process.cwd(), args.sitemap);
    return fs.readFile(file, 'utf8');
  }
  const url = `${args.base}/sitemap.xml`;
  const response = await fetchWithTimeout(url, args.timeoutMs);
  if (!response.ok) throw new Error(`sitemap HTTP ${response.status}: ${url}`);
  return response.text();
}

async function fetchWithTimeout(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: { 'user-agent': 'generatepasswordto-seo-audit/1.0' },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function mapWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  async function run() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}

function toTargetUrl(sitemapUrl, base) {
  const parsed = new URL(sitemapUrl, base);
  return `${base}${parsed.pathname}${parsed.search}`;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const base = normalizeBase(args.base);
  const isLocalBase = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(base);
  const expectedOrigin = normalizeBase(args.origin || (isLocalBase ? SITE_ORIGIN : base));
  const sitemapXml = await loadSitemap(args);
  const sitemapUrls = extractSitemapUrls(sitemapXml).filter((url) => {
    try {
      return new URL(url).origin === expectedOrigin || new URL(url).origin === base;
    } catch {
      return false;
    }
  });
  if (sitemapUrls.length === 0) throw new Error('No URLs found in sitemap');

  console.log(`SEO live audit: ${sitemapUrls.length} sitemap URLs fetched from ${base}, canonical origin ${expectedOrigin}`);

  const pageSignalsByPath = {};
  const imageUrls = new Set();
  const pages = await mapWithConcurrency(sitemapUrls, args.concurrency, async (sitemapUrl) => {
    const targetUrl = toTargetUrl(sitemapUrl, base);
    const pathname = new URL(targetUrl).pathname;
    try {
      const response = await fetchWithTimeout(targetUrl, args.timeoutMs);
      const html = await response.text();
      if (response.status === 200) {
        const signals = parsePageSignals(html);
        pageSignalsByPath[pathname] = signals;
        if (signals.ogImage) {
          imageUrls.add(signals.ogImage);
        }
      }
      return { pathname, status: response.status, html };
    } catch (error) {
      return { pathname, status: 0, html: '', error: error.message };
    }
  });

  const imageResults = {};
  await mapWithConcurrency([...imageUrls], args.concurrency, async (imageUrl) => {
    try {
      const resolved = new URL(imageUrl, expectedOrigin);
      const fetchUrl =
        resolved.origin === expectedOrigin ? `${base}${resolved.pathname}${resolved.search}` : resolved.href;
      const response = await fetchWithTimeout(fetchUrl, args.timeoutMs);
      imageResults[imageUrl] = {
        status: response.status,
        contentType: response.headers.get('content-type') || '',
      };
    } catch (error) {
      imageResults[imageUrl] = { status: 0, contentType: '', error: error.message };
    }
  });

  const reports = pages.map((page) =>
    auditPage({
      pathname: page.pathname,
      status: page.status,
      html: page.html,
      siteOrigin: expectedOrigin,
      imageResults,
      pageSignalsByPath,
    }),
  );

  const failed = reports.filter((report) => report.issues.length > 0);
  for (const report of failed) {
    console.log(`FAIL ${report.pathname}`);
    for (const issue of report.issues) console.log(`  - ${issue}`);
  }

  const summary = {
    base,
    origin: expectedOrigin,
    total: reports.length,
    passed: reports.length - failed.length,
    failed: failed.length,
    issues: reports.reduce((sum, report) => sum + report.issues.length, 0),
    checkedImages: imageResults,
    failures: failed.map((report) => ({ pathname: report.pathname, issues: report.issues })),
  };

  if (args.json) {
    await fs.writeFile(path.resolve(process.cwd(), args.json), JSON.stringify(summary, null, 2), 'utf8');
  }

  console.log(`Summary: ${summary.total} URLs, ${summary.passed} passed, ${summary.failed} failed, ${summary.issues} issues`);
  process.exit(summary.failed === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(`SEO live audit failed: ${error.message}`);
  process.exit(2);
});

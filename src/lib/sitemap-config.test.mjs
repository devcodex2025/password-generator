import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = require(path.join(repoRoot, 'next-sitemap.config.js'));

test('internal /cjk URLs are dropped (the proxy redirects them to /zh and /ja)', async () => {
  for (const p of ['/cjk', '/cjk/zh', '/cjk/ja/guides/wifi-password-guide']) {
    assert.equal(await config.transform(config, p), null, p);
  }
  assert.ok(await config.transform(config, '/zh/guides'));
});

test('root / is excluded (redirects to /en); /en is canonical', async () => {
  assert.equal(await config.transform(config, '/'), null);
  const urls = (await config.additionalPaths(config)).map((e) => e.loc);
  assert.ok(urls.includes('/en'));
  assert.ok(!urls.includes('/'));
});

test('password-statistics-2026 is listed for all 12 locales', async () => {
  const urls = (await config.additionalPaths(config)).map((e) => e.loc);
  const stats = urls.filter((loc) => loc.endsWith('/password-statistics-2026')).sort();
  assert.deepEqual(stats, ['de', 'en', 'es', 'fr', 'it', 'ja', 'pl', 'pt', 'ru', 'uk', 'vi', 'zh'].map((l) => `/${l}/password-statistics-2026`));
});

test('home, guide hub and guide pages carry symmetric 12-locale alternates including vi', async () => {
  const paths = await config.additionalPaths(config);
  const expectedHreflangs = ['de', 'en', 'es', 'fr', 'it', 'ja', 'pl', 'pt', 'ru', 'uk', 'vi', 'x-default', 'zh'].sort();

  const homeUrLs = paths.filter((entry) => /^\/(en|[a-z]{2})$/.test(entry.loc));
  assert.equal(homeUrLs.length, 12);
  const viHome = homeUrLs.find((entry) => entry.loc === '/vi');
  assert.ok(viHome);
  assert.deepEqual(viHome.alternateRefs.map((ref) => ref.hreflang).sort(), expectedHreflangs);
  assert.ok(!viHome.alternateRefs.some((ref) => ref.hreflang === 'ua'));
  assert.equal(viHome.alternateRefs.find((ref) => ref.hreflang === 'x-default').href, 'https://www.generatepasswordto.me/en');

  const guidePages = paths.filter((entry) => entry.loc.includes('/guides/'));
  assert.ok(guidePages.length > 0);
  for (const page of guidePages) {
    const hreflangs = page.alternateRefs.map((ref) => ref.hreflang).sort();
    assert.deepEqual(hreflangs, expectedHreflangs, `${page.loc} alternate set`);
  }
});

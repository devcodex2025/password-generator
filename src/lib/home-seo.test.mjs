import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');

const metadataSource = read('src/lib/home-metadata.ts');
const supportedLangs = [
  ...metadataSource
    .match(/export const SUPPORTED_LANGS = \[([^\]]+)\]/)[1]
    .matchAll(/'([a-z]{2})'/g),
].map((match) => match[1]);

const accordionSource = read('src/components/SeoAccordion.jsx');
const faqBlock = accordionSource.slice(
  accordionSource.indexOf('function getTrustFaq'),
  accordionSource.indexOf('const SeoAccordion'),
);

const structuredSource = read('src/lib/home-structured-data.ts');
const qaBlock = structuredSource.slice(
  structuredSource.indexOf('const qa = ['),
  structuredSource.indexOf('].filter'),
);

function faqPairs(block) {
  const entries = [...block.matchAll(/\b(question|q):\s*t\('(faq_[^']+)'[\s\S]*?\b(answer|a):\s*t\('(faq_[^']+)'/g)];
  return entries.map((match) => [match[2], match[4]]);
}

const accordionPairs = faqPairs(faqBlock);
const structuredPairs = faqPairs(qaBlock);
const lang = JSON.parse(read('src/components/lang.json'));

test('FAQPage JSON-LD keeps exact parity with the visible FAQ accordion', () => {
  assert.ok(accordionPairs.length >= 10, 'expected the visible FAQ to contain at least 10 items');
  assert.deepEqual(structuredPairs, accordionPairs);
});

test('FAQ and generator-mode copy is localized for every supported locale', () => {
  assert.equal(supportedLangs.length, 12);
  const keys = [
    ...new Set([
      ...accordionPairs.flat(),
      'faq_related_guides',
      'generator_modes_title',
      'generator_modes_intro',
      'generator_modes_chars_preset',
      'generator_modes_words',
      'generator_modes_pin',
      'generator_modes_try',
    ]),
  ];

  for (const key of keys) {
    for (const locale of supportedLangs) {
      const value = lang[key]?.[locale];
      assert.ok(typeof value === 'string' && value.trim(), `${key} missing for ${locale}`);
      if (locale !== 'en') {
        assert.notEqual(value, lang[key].en, `${key} is untranslated for ${locale}`);
      }
    }
  }

  for (const locale of supportedLangs) {
    assert.ok(
      lang.generator_modes_chars_preset[locale].includes('{{length}}'),
      `generator_modes_chars_preset placeholder missing for ${locale}`,
    );
  }
});

test('home FAQ and strong-password guide link to related guides', () => {
  assert.match(accordionSource, /faq_related_guides/);
  for (const slug of [
    'how-to-create-strong-passwords',
    'passphrase-vs-password-entropy',
    'wifi-password-guide',
    'two-factor-authentication-basics',
    'what-to-do-after-password-breach',
  ]) {
    assert.match(accordionSource, new RegExp(`/guides/${slug}`));
  }

  const interlinkPlan = read('src/lib/guides-interlink-plan.ts');
  const strongGuide = interlinkPlan.match(/'how-to-create-strong-passwords': \[([\s\S]*?)\n  \],/)?.[1] ?? '';
  assert.match(strongGuide, /target: 'two-factor-authentication-basics', anchorKey: 'combine-with-mfa'/);
  assert.match(strongGuide, /target: 'what-to-do-after-password-breach', anchorKey: 'respond-to-password-breach'/);

  const anchors = read('src/lib/interlinking-anchors.ts');
  for (const key of ['combine-with-mfa', 'respond-to-password-breach']) {
    assert.match(anchors, new RegExp(`'${key}': \\{`));
  }
});

test('length, passphrase and Wi-Fi guide pages offer generator preset/mode links', () => {
  const component = read('src/components/guides/GuideGeneratorLinks.tsx');
  for (const slug of ['how-to-create-strong-passwords', 'passphrase-vs-password-entropy', 'wifi-password-guide']) {
    assert.match(component, new RegExp(`'${slug}':`));
  }
  assert.match(component, /mode: 'words'/);
  assert.match(component, /mode: 'pin'/);
  assert.match(component, /length: 16/);
  assert.match(component, /#generator/);

  const generator = read('src/components/PasswordGenerator/PasswordGenerator.tsx');
  assert.match(generator, /id="generator"/);
  assert.match(generator, /params\.get\('mode'\)/);
  assert.match(generator, /params\.get\('length'\)/);
});

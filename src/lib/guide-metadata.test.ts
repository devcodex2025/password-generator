import { describe, expect, it } from 'vitest';
import { buildGuideMetadata } from '@/lib/guide-metadata';

function robotsIndex(metadata: ReturnType<typeof buildGuideMetadata>) {
  const robots = metadata.robots;
  return typeof robots === 'object' && robots !== null ? robots.index : undefined;
}

const slug = 'how-to-create-strong-passwords';
const guideBase = {
  seoTitle: 'Strong passwords guide',
  seoDescription: 'How to create strong passwords.',
  keywords: ['passwords'],
};

describe('Ukrainian guide metadata', () => {
  it('indexes and self-canonicalizes a uk guide backed by a ua row', () => {
    const metadata = buildGuideMetadata({
      slug,
      locale: 'uk',
      guide: { ...guideBase, locale: 'ua' },
    });

    expect(robotsIndex(metadata)).toBe(true);
    expect(metadata.alternates?.canonical).toBe(`https://www.generatepasswordto.me/uk/guides/${slug}`);
    const languages = metadata.alternates?.languages as Record<string, string>;
    expect(languages.uk).toBe(`https://www.generatepasswordto.me/uk/guides/${slug}`);
    expect(languages['x-default']).toBe(`https://www.generatepasswordto.me/en/guides/${slug}`);
  });

  it('indexes a guide whose repository locale is already normalized to uk', () => {
    const metadata = buildGuideMetadata({
      slug,
      locale: 'uk',
      guide: { ...guideBase, locale: 'uk' },
    });

    expect(robotsIndex(metadata)).toBe(true);
    expect(metadata.alternates?.canonical).toBe(`https://www.generatepasswordto.me/uk/guides/${slug}`);
  });

  it('keeps true fallbacks noindex with canonical to /en', () => {
    const metadata = buildGuideMetadata({
      slug,
      locale: 'vi',
      guide: { ...guideBase, locale: 'en' },
    });

    expect(robotsIndex(metadata)).toBe(false);
    expect(metadata.alternates?.canonical).toBe(`https://www.generatepasswordto.me/en/guides/${slug}`);
  });

  it('keeps untranslated locales noindex', () => {
    const metadata = buildGuideMetadata({
      slug,
      locale: 'xx',
      guide: { ...guideBase, locale: 'xx' },
    });

    expect(robotsIndex(metadata)).toBe(false);
    expect(metadata.alternates?.canonical).toBe(`https://www.generatepasswordto.me/en/guides/${slug}`);
  });
});

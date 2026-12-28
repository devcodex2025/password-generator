import { describe, expect, it } from 'vitest';
import { BASE_URL, SHARED_OG_IMAGE_PATH, buildStaticPageSocialMetadata } from '@/lib/static-page-metadata';

describe('buildStaticPageSocialMetadata', () => {
  it('returns a shared og:image and matching twitter card', () => {
    const result = buildStaticPageSocialMetadata({
      title: 'Contact Generate Password To Me',
      description: 'Contact description',
      canonical: `${BASE_URL}/en/contact`,
    });

    expect(result.openGraph).toMatchObject({
      title: 'Contact Generate Password To Me',
      description: 'Contact description',
      url: `${BASE_URL}/en/contact`,
      type: 'website',
    });
    expect(result.openGraph?.images).toEqual([
      {
        url: `${BASE_URL}${SHARED_OG_IMAGE_PATH}`,
        width: 1200,
        height: 630,
        alt: 'Contact Generate Password To Me',
      },
    ]);
    expect(result.twitter).toEqual({
      card: 'summary_large_image',
      title: 'Contact Generate Password To Me',
      description: 'Contact description',
      images: [`${BASE_URL}${SHARED_OG_IMAGE_PATH}`],
    });
  });

  it('supports article metadata and an explicit image alt', () => {
    const result = buildStaticPageSocialMetadata({
      title: 'Password security statistics 2026',
      description: 'Statistics description',
      canonical: `${BASE_URL}/en/password-statistics-2026`,
      type: 'article',
      imageAlt: 'Password statistics preview',
    });

    expect(result.openGraph).toMatchObject({ type: 'article' });
    expect(result.openGraph?.images).toMatchObject([{ alt: 'Password statistics preview' }]);
  });
});

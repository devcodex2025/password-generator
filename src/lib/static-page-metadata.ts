import type { Metadata } from 'next';

export const BASE_URL = 'https://www.generatepasswordto.me';
export const SHARED_OG_IMAGE_PATH = '/images/generate-password-preview.png';

type StaticPageSocialInput = {
  title: string;
  description: string;
  canonical: string;
  type?: 'website' | 'article';
  imageAlt?: string;
};

/**
 * Shared Open Graph and Twitter metadata for static pages so every locale
 * ships its own og:image and matching twitter card values.
 */
export function buildStaticPageSocialMetadata({
  title,
  description,
  canonical,
  type = 'website',
  imageAlt,
}: StaticPageSocialInput): Pick<Metadata, 'openGraph' | 'twitter'> {
  const imageUrl = `${BASE_URL}${SHARED_OG_IMAGE_PATH}`;

  return {
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'generatepasswordto.me',
      type,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: imageAlt ?? title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
  };
}

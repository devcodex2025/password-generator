export const SITE_URL = 'https://www.generatepasswordto.me';
export const SITE_LOGO_URL = `${SITE_URL}/android-chrome-512x512.png`;
export const SITE_OG_IMAGE_URL = `${SITE_URL}/images/generate-password-preview.png`;

export type BreadcrumbJsonLdItem = {
  name: string;
  item: string;
};

export function buildBreadcrumbJsonLd(items: BreadcrumbJsonLdItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((entry, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: entry.name,
      item: entry.item,
    })),
  };
}

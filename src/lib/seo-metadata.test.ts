import { describe, expect, it } from 'vitest';
import { ABOUT_COPY } from '@/lib/about-i18n';
import { CONTACT_COPY } from '@/lib/contact-i18n';
import { getStaticPageCopy } from '@/lib/static-pages-i18n';
import { getLegalMetaDescription } from '@/lib/legal-meta';
import { getStatsMeta } from '@/lib/stats-meta-i18n';
import { GUIDES_META_I18N } from '@/lib/guides-meta-i18n';
import { getAffiliateStrings } from '@/components/affiliate/affiliate-i18n';
import { buildHomeMetadata, buildMetaDescription, buildMetaTitle, OG_LOCALE_MAP } from '@/lib/home-metadata';
import { ARTICLE_CATALOG, getArticleContentLocale, getLocalizedArticle } from '@/content/articles';
import {
  CJK_TITLE_MAX_WIDTH,
  descriptionQualityIssues,
  titleQualityIssues,
  visualWidth,
} from '../../scripts/lib/seo-live-audit-core.mjs';

const LOCALES = ['en', 'uk', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'pl', 'vi'] as const;
const CJK_LOCALES = new Set(['zh', 'ja']);

type MetadataEntry = {
  url: string;
  locale: string;
  title: string;
  description: string;
};

function collectMetadata(): MetadataEntry[] {
  const entries: MetadataEntry[] = [];

  for (const locale of LOCALES) {
    const home = buildHomeMetadata(locale);
    const staticCopy = getStaticPageCopy(locale);
    const stats = getStatsMeta(locale);
    const managers = getAffiliateStrings(locale);
    const guides = GUIDES_META_I18N[locale] ?? GUIDES_META_I18N.en;

    entries.push(
      {
        url: `/${locale}`,
        locale,
        title: String(home.title),
        description: String(home.description),
      },
      {
        url: `/${locale}/about`,
        locale,
        title: (ABOUT_COPY[locale] ?? ABOUT_COPY.en).title,
        description: (ABOUT_COPY[locale] ?? ABOUT_COPY.en).metaDescription,
      },
      {
        url: `/${locale}/contact`,
        locale,
        title: staticCopy.contactMetaTitle,
        description: (CONTACT_COPY[locale] ?? CONTACT_COPY.en).metaDescription,
      },
      {
        url: `/${locale}/privacy-policy`,
        locale,
        title: staticCopy.privacyPolicy,
        description: getLegalMetaDescription(locale, 'privacy'),
      },
      {
        url: `/${locale}/terms-of-service`,
        locale,
        title: staticCopy.termsOfService,
        description: getLegalMetaDescription(locale, 'terms'),
      },
      {
        url: `/${locale}/password-statistics-2026`,
        locale,
        title: stats.title,
        description: stats.description,
      },
      {
        url: `/${locale}/best-password-managers-2026`,
        locale,
        title: managers.pageTitle,
        description: managers.pageDescription,
      },
      {
        url: `/${locale}/guides`,
        locale,
        title: guides.title,
        description: guides.description,
      },
    );

    for (const article of ARTICLE_CATALOG) {
      if (!getArticleContentLocale(article, locale)) continue;
      const content = getLocalizedArticle(article, locale);
      entries.push({
        url: `/${locale}/guides/${article.slug}`,
        locale,
        title: content.seoTitle,
        description: content.seoDescription,
      });
    }
  }

  return entries;
}

const metadata = collectMetadata();

describe('SEO metadata across all localized URLs', () => {
  it('covers all 240 sitemap URLs', () => {
    expect(metadata).toHaveLength(240);
    expect(new Set(metadata.map((entry) => entry.url)).size).toBe(240);
  });

  it('keeps every title within 60 characters', () => {
    const tooLong = metadata
      .filter((entry) => entry.title.length > 60)
      .map((entry) => `${entry.url} (${entry.title.length}): ${entry.title}`);
    expect(tooLong).toEqual([]);
  });

  it('keeps every description within locale limits', () => {
    const invalid = metadata
      .filter((entry) => {
        const cjk = CJK_LOCALES.has(entry.locale);
        const min = cjk ? 70 : 120;
        const max = cjk ? 90 : 160;
        return entry.description.length < min || entry.description.length > max;
      })
      .map((entry) => `${entry.url} (${entry.description.length}): ${entry.description}`);
    expect(invalid).toEqual([]);
  });

  it('has no duplicate titles or descriptions across locales', () => {
    const duplicateTitles = [...metadata.reduce((map, entry) => {
      map.set(entry.title, [...(map.get(entry.title) ?? []), entry.url]);
      return map;
    }, new Map<string, string[]>())].filter(([, urls]) => urls.length > 1);
    const duplicateDescriptions = [...metadata.reduce((map, entry) => {
      map.set(entry.description, [...(map.get(entry.description) ?? []), entry.url]);
      return map;
    }, new Map<string, string[]>())].filter(([, urls]) => urls.length > 1);

    expect(duplicateTitles).toEqual([]);
    expect(duplicateDescriptions).toEqual([]);
  });

  it('keeps OG locale codes valid', () => {
    expect(OG_LOCALE_MAP.zh).toBe('zh_CN');
    expect(OG_LOCALE_MAP.ja).toBe('ja_JP');
  });

  it('has no truncated, duplicated, or malformed title/description text', () => {
    const brokenTitles = metadata
      .map((entry) => ({ url: entry.url, issues: titleQualityIssues(entry.title, entry.locale) }))
      .filter((entry) => entry.issues.length > 0);
    const brokenDescriptions = metadata
      .map((entry) => ({ url: entry.url, issues: descriptionQualityIssues(entry.description) }))
      .filter((entry) => entry.issues.length > 0);

    expect(brokenTitles).toEqual([]);
    expect(brokenDescriptions).toEqual([]);
    expect(metadata.some((entry) => /v4\.\s+0/i.test(`${entry.title} ${entry.description}`))).toBe(false);
  });

  it('keeps CJK titles within 50 visual width units', () => {
    const tooWide = metadata
      .filter((entry) => CJK_LOCALES.has(entry.locale) && visualWidth(entry.title) > CJK_TITLE_MAX_WIDTH)
      .map((entry) => `${entry.url} (${visualWidth(entry.title)}): ${entry.title}`);
    expect(tooWide).toEqual([]);
  });

  it('does not append a brand suffix to home titles', () => {
    const homeEntries = metadata.filter((entry) => /^\/[a-z]{2}$/.test(entry.url));
    expect(homeEntries).toHaveLength(12);
    const withSuffix = homeEntries
      .filter((entry) => /\|\s*generatepasswordto\.me\s*$/i.test(entry.title))
      .map((entry) => entry.url);
    expect(withSuffix).toEqual([]);
  });

  it('serves the planned P1 titles and descriptions', () => {
    const byUrl = new Map(metadata.map((entry) => [entry.url, entry]));
    const expected: Record<string, { title: string; description: string }> = {
      '/en': {
        title: 'Password Generator: Strong, Random & Free',
        description:
          'Free password generator for strong, random passwords and memorable passphrases. Runs locally in your browser, supports NIST 800-63B, and needs no signup.',
      },
      '/uk': {
        title: 'Генератор паролів онлайн: надійні та безкоштовні',
        description:
          'Створюйте надійні випадкові паролі та парольні фрази за NIST 800-63B. Безкоштовно, без реєстрації, генерація локально у браузері.',
      },
      '/ru': {
        title: 'Генератор паролей онлайн: надёжные и бесплатные',
        description:
          'Создавайте надёжные случайные пароли и парольные фразы по NIST 800-63B. Бесплатно, без регистрации, генерация локально в браузере.',
      },
      '/zh': {
        title: '密码生成器：免费在线生成强密码',
        description:
          '免费在线密码生成器，创建符合 NIST 800-63B 的强随机密码或易记口令短语。无需注册，所有密码均在本地浏览器生成，并支持自定义长度与字符集。',
      },
      '/ja': {
        title: 'パスワード生成ツール：無料・安全・ブラウザ内で作成',
        description:
          '無料のパスワード生成ツール。NIST 800-63B 準拠の強力なランダムパスワードやパスフレーズを作成。登録不要で、ブラウザ内だけで生成します。',
      },
      '/en/guides/nist-800-63b-password-rules': {
        title: 'NIST 800-63B Password Rules: A Practical 2026 Summary',
        description:
          'NIST 800-63B in plain English: minimum length, breached-password checks, no forced rotation, MFA, and password hashing for 2026.',
      },
      '/en/guides/passphrase-vs-password-entropy': {
        title: 'Passphrase vs Password: Which Is Stronger?',
        description:
          'Four EFF words give about 52 bits of entropy; a 12-character random password gives about 79. See when each option is stronger.',
      },
      '/en/guides/pci-dss-password-requirements': {
        title: 'PCI DSS Password Requirements for Teams in 2026',
        description:
          'PCI DSS v4.0 password requirements in plain English: minimum length, MFA, service accounts, rotation, and how to align team workflows.',
      },
      '/en/best-password-managers-2026': {
        title: 'NordPass vs 1Password vs Bitwarden: 2026 Comparison',
        description:
          'NordPass vs 1Password vs Bitwarden compared on features, pricing, security, and usability, with a clear verdict for 2026.',
      },
      '/ja/guides/pci-dss-password-requirements': {
        title: 'PCI DSS パスワード要件：2026年版ガイド',
        description:
          'PCI DSS v4.0のパスワード要件を解説。最小長、MFA、サービスアカウント、ローテーション、チームでの運用方法まで詳しくまとめています。',
      },
    };

    for (const [url, target] of Object.entries(expected)) {
      const entry = byUrl.get(url);
      expect(entry, url).toBeDefined();
      expect(entry?.title, `${url} title`).toBe(target.title);
      expect(entry?.description, `${url} description`).toBe(target.description);
    }
  });

  it('truncates home helper descriptions on sentence boundaries and titles on word boundaries', () => {
    const rawDescription =
      'First complete sentence that fits comfortably. Second sentence would push this over the limit and must not be cut mid-sentence at all, even if the copy keeps going.';
    const description = buildMetaDescription(rawDescription);
    expect(description).toBe('First complete sentence that fits comfortably.');
    expect(descriptionQualityIssues(description)).toEqual([]);

    const rawTitle = 'Password Generator for Strong Random Passwords';
    const title = buildMetaTitle(rawTitle, 'en');
    expect(title.length).toBeLessThanOrEqual(60);
    expect(title).toMatch(/^Password Generator/);
    expect(title.endsWith(' ')).toBe(false);
    expect(title).not.toContain('| generatepasswordto.me');
    expect(titleQualityIssues(title, 'en')).toEqual([]);

    const cjkTitle = buildMetaTitle('パスワード生成ツール：無料・安全・ブラウザ内で作成するための完全ガイド', 'ja');
    expect(visualWidth(cjkTitle)).toBeLessThanOrEqual(CJK_TITLE_MAX_WIDTH);
    expect(titleQualityIssues(cjkTitle, 'ja')).toEqual([]);
    expect(buildMetaTitle('Password Generator | generatepasswordto.me', 'en')).toBe('Password Generator');
  });
});

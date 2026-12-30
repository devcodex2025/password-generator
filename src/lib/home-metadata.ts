import type { Metadata } from 'next';
import seoData from '@/components/SeoData';

export const BASE_URL = 'https://www.generatepasswordto.me';

export const SUPPORTED_LANGS = ['en', 'uk', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'pl', 'vi'] as const;

export const HREFLANG_MAP: Record<string, string> = {};

export const OG_LOCALE_MAP: Record<string, string> = {
  en: 'en_US',
  uk: 'uk_UA',
  es: 'es_ES',
  fr: 'fr_FR',
  de: 'de_DE',
  it: 'it_IT',
  pt: 'pt_PT',
  ru: 'ru_RU',
  zh: 'zh_CN',
  ja: 'ja_JP',
  pl: 'pl_PL',
  vi: 'vi_VN',
};

const BRAND = 'generatepasswordto.me';
const META_TITLE_MAX = 60;
const CJK_TITLE_MAX_WIDTH = 50;
const META_DESCRIPTION_MAX = 155;
const DEFAULT_META_TITLE_BASE = 'Password generator';
const DEFAULT_META_DESCRIPTION = 'Generate strong, secure passwords quickly with generatepasswordto.me.';
const CJK_LOCALES = new Set(['zh', 'ja']);

export function visualWidth(value: string): number {
  let width = 0;
  for (const char of value) {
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

export const HTML_LANG_MAP: Record<string, string> = {
  en: 'en',
  uk: 'uk',
  es: 'es',
  fr: 'fr',
  de: 'de',
  it: 'it',
  pt: 'pt',
  ru: 'ru',
  zh: 'zh',
  ja: 'ja',
  pl: 'pl',
  vi: 'vi',
};

// Keyword-first titles written to fit SERP limits without a brand suffix:
// 60 characters for Latin scripts, 25 full-width characters (50 width units)
// for CJK.
const localizedMetaTitles: Record<string, string> = {
  en: 'Password Generator: Strong, Random & Free',
  uk: 'Генератор паролів онлайн: надійні та безкоштовні',
  es: 'Generador de contraseñas seguras',
  fr: 'Générateur de mots de passe forts',
  de: 'Sicherer Passwort-Generator',
  it: 'Generatore di password sicure',
  pt: 'Gerador de senhas fortes',
  ru: 'Генератор паролей онлайн: надёжные и бесплатные',
  zh: '密码生成器：免费在线生成强密码',
  ja: 'パスワード生成ツール：無料・安全・ブラウザ内で作成',
  pl: 'Generator silnych haseł online',
  vi: 'Tạo mật khẩu ngẫu nhiên mạnh',
};

const localizedMetaDescriptions: Record<string, string> = {
  en: 'Free password generator for strong, random passwords and memorable passphrases. Runs locally in your browser, supports NIST 800-63B, and needs no signup.',
  uk: 'Створюйте надійні випадкові паролі та парольні фрази за NIST 800-63B. Безкоштовно, без реєстрації, генерація локально у браузері.',
  es: 'Generador de contraseñas gratis: crea contraseñas aleatorias seguras o frases memorables según NIST 800-63B. Generado en tu navegador, sin enviar datos.',
  fr: 'Générateur de mots de passe gratuit : créez des mots de passe forts et aléatoires ou des phrases secrètes selon NIST 800-63B. Généré dans votre navigateur.',
  de: 'Kostenloser Passwort-Generator: starke, zufällige Passwörter oder merkbare Passphrasen nach NIST 800-63B. Lokal im Browser erzeugt – ohne Speicherung.',
  it: 'Generatore di password gratuito: crea password forti e casuali o passphrase memorabili secondo NIST 800-63B. Generato nel browser, senza salvataggio.',
  pt: 'Gerador de senhas grátis: crie senhas fortes e aleatórias ou frases memoráveis conforme NIST 800-63B. Gerado no navegador, sem armazenamento.',
  ru: 'Создавайте надёжные случайные пароли и парольные фразы по NIST 800-63B. Бесплатно, без регистрации, генерация локально в браузере.',
  zh: '免费在线密码生成器，创建符合 NIST 800-63B 的强随机密码或易记口令短语。无需注册，所有密码均在本地浏览器生成，并支持自定义长度与字符集。',
  ja: '無料のパスワード生成ツール。NIST 800-63B 準拠の強力なランダムパスワードやパスフレーズを作成。登録不要で、ブラウザ内だけで生成します。',
  pl: 'Darmowy generator haseł online: twórz silne, losowe hasła lub łatwe do zapamiętania frazy zgodnie z NIST 800-63B. Generowane lokalnie w przeglądarce.',
  vi: 'Trình tạo mật khẩu miễn phí: tạo mật khẩu mạnh, ngẫu nhiên hoặc cụm từ dễ nhớ theo NIST 800-63B. Tạo ngay trong trình duyệt, không gửi lên máy chủ.',
};

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const stripBrandSuffix = (value: string) => {
  const suffixPattern = new RegExp(`\\s*\\|\\s*${escapeRegExp(BRAND)}\\s*$`, 'i');
  return (value || '').replace(suffixPattern, '').trim();
};

const truncateTitleBase = (value: string, max: number, cjk: boolean) => {
  const trimmed = (value || '').trim();
  if (!trimmed) return '';
  const fits = (candidate: string) => (cjk ? visualWidth(candidate) <= max : candidate.length <= max);
  if (fits(trimmed)) return trimmed;

  let truncated = '';
  for (const char of trimmed) {
    if (!fits(truncated + char)) break;
    truncated += char;
  }
  truncated = truncated.trim();

  // If the cut landed inside a word, step back to the last word boundary.
  const nextChar = trimmed.slice(truncated.length, truncated.length + 1);
  if (nextChar && !/\s/.test(nextChar)) {
    const boundary = truncated.lastIndexOf(' ');
    if (boundary > 0) truncated = truncated.slice(0, boundary).trim();
  }

  return truncated.replace(/[\s:;,\-–—]+$/u, '').trim();
};

export const buildMetaTitle = (rawTitle?: string, locale = 'en') => {
  const baseValue = stripBrandSuffix(rawTitle || '');
  const cjk = CJK_LOCALES.has(locale);
  const max = cjk ? CJK_TITLE_MAX_WIDTH : META_TITLE_MAX;
  const truncated = truncateTitleBase(baseValue || DEFAULT_META_TITLE_BASE, max, cjk);
  return truncated || DEFAULT_META_TITLE_BASE;
};

const SENTENCE_END = /[.!?](?=\s|$)|[。！？]/gu;

export const buildMetaDescription = (rawDescription?: string) => {
  const source = (rawDescription || DEFAULT_META_DESCRIPTION).trim();
  if (!source) return DEFAULT_META_DESCRIPTION;
  if (source.length <= META_DESCRIPTION_MAX) return source;

  let lastSentenceEnd = 0;
  for (const match of source.matchAll(SENTENCE_END)) {
    let end = (match.index ?? 0) + match[0].length;
    while (end < source.length && /["'»”’)\]]/.test(source[end])) end += 1;
    if (end > META_DESCRIPTION_MAX) break;
    lastSentenceEnd = end;
  }

  // Never cut a description in the middle of a sentence. If a single long
  // sentence exceeds the limit, keep it intact so the metadata audit flags it.
  return lastSentenceEnd > 0 ? source.slice(0, lastSentenceEnd).trim() : source;
};

export function getLocalizedMetaDescription(locale: string): string {
  return localizedMetaDescriptions[locale] || localizedMetaDescriptions.en;
}

/**
 * Home / generator metadata (canonical, OG, Twitter, icons). Used by `[locale]/layout` and root `app/page`.
 */
export function buildHomeMetadata(locale: string): Metadata {
  const canonical = locale === 'en' ? `${BASE_URL}/en` : `${BASE_URL}/${locale}`.replace(/\/$/, '');

  const metaTitle = buildMetaTitle(localizedMetaTitles[locale] || localizedMetaTitles.en, locale);
  const metaDescription = buildMetaDescription(localizedMetaDescriptions[locale] || localizedMetaDescriptions.en);
  const seoInfo = seoData.find((data) => data.language === locale) || seoData.find((data) => data.language === 'en');
  const keywords = seoInfo?.keywords || [
    'password generator',
    'strong password',
    'secure password',
    'random password',
    'password strength',
  ];

  return {
    metadataBase: new URL(BASE_URL),
    title: metaTitle,
    description: metaDescription,
    keywords,
    other: {
      'google-adsense-account': process.env.NEXT_PUBLIC_ADSENSE_CLIENT || 'ca-pub-5995594246081561',
    },
    manifest: '/manifest.json',
    icons: {
      icon: [
        { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
        { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
        { url: '/favicon.ico', sizes: 'any' },
      ],
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    },
    alternates: {
      canonical,
      languages: {
        ...Object.fromEntries(
          SUPPORTED_LANGS.map((lang) => [HREFLANG_MAP[lang] || lang, lang === 'en' ? `${BASE_URL}/en` : `${BASE_URL}/${lang}`])
        ),
        'x-default': `${BASE_URL}/en`,
      },
    },
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      url: canonical,
      siteName: 'generatepasswordto.me',
      type: 'website',
      images: [
        {
          url: '/images/generate-password-preview.png',
          width: 1200,
          height: 630,
          alt: 'Generate Password To Me Preview',
        },
      ],
      locale: OG_LOCALE_MAP[locale] || 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDescription,
      images: ['/images/generate-password-preview.png'],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    },
  };
}

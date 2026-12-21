import Link from 'next/link';
import lang from '@/components/lang.json';
import { homeHref } from '@/lib/locale-links';

type GeneratorMode = 'chars' | 'words' | 'pin';

interface GeneratorAction {
  mode: GeneratorMode;
  length?: number;
}

const GENERATOR_LINKS_BY_GUIDE: Record<string, GeneratorAction[]> = {
  'how-to-create-strong-passwords': [
    { mode: 'chars', length: 8 },
    { mode: 'chars', length: 12 },
    { mode: 'chars', length: 16 },
    { mode: 'chars', length: 20 },
  ],
  'passphrase-vs-password-entropy': [
    { mode: 'words', length: 5 },
    { mode: 'pin' },
  ],
  'wifi-password-guide': [
    { mode: 'chars', length: 16 },
    { mode: 'chars', length: 20 },
  ],
};

function translate(key: string, locale: string, vars?: Record<string, string | number>): string {
  const entry = (lang as unknown as Record<string, Record<string, string>>)[key];
  let value = entry?.[locale] ?? entry?.['en'] ?? key;
  if (vars) {
    for (const [name, replacement] of Object.entries(vars)) {
      value = value.split(`{{${name}}}`).join(String(replacement));
    }
  }
  return value;
}

function actionLabel(action: GeneratorAction, locale: string): string {
  if (action.mode === 'words') return translate('generator_modes_words', locale);
  if (action.mode === 'pin') return translate('generator_modes_pin', locale);
  return translate('generator_modes_chars_preset', locale, { length: action.length ?? '' });
}

function actionHref(action: GeneratorAction, locale: string): string {
  const params = new URLSearchParams({ mode: action.mode });
  if (typeof action.length === 'number') params.set('length', String(action.length));
  return `${homeHref(locale)}?${params.toString()}#generator`;
}

interface GuideGeneratorLinksProps {
  locale: string;
  slug: string;
}

export default function GuideGeneratorLinks({ locale, slug }: GuideGeneratorLinksProps) {
  const actions = GENERATOR_LINKS_BY_GUIDE[slug];
  if (!actions || actions.length === 0) return null;

  return (
    <section className="mt-5 rounded-24 border border-[#D1E9FF] dark:border-[#374151] bg-[#F0F8FF] dark:bg-[#0A1A2B] p-4 shadow-sm">
      <h2 className="text-lg font-semibold text-[#071016] dark:text-[#e0e0e0]">
        {translate('generator_modes_try', locale)}
      </h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {actions.map((action) => (
          <Link
            key={`${action.mode}-${action.length ?? 'default'}`}
            href={actionHref(action, locale)}
            className="inline-flex min-h-11 items-center rounded-xl border-2 border-[#D1E9FF] bg-white px-3 py-2 text-sm font-semibold text-[#2A4E63] transition-colors hover:border-[#2A4E63] hover:bg-[#E5F6FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2A4E63] dark:border-[#374151] dark:bg-[#111827] dark:text-[#d7f2ff] dark:hover:border-[#38beff] dark:hover:text-white dark:focus-visible:outline-[#38beff]"
          >
            {actionLabel(action, locale)}
          </Link>
        ))}
      </div>
    </section>
  );
}

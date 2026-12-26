'use client';

import { useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';
import lang from './lang.json';

function t(key: string, language: string, vars?: Record<string, string | number>): string {
  const entry = (lang as unknown as Record<string, Record<string, string>>)[key];
  let value = entry?.[language] ?? entry?.['en'] ?? key;
  if (vars) {
    for (const [name, replacement] of Object.entries(vars)) {
      value = value.split(`{{${name}}}`).join(String(replacement));
    }
  }
  return value;
}

const LENGTH_PRESETS = [8, 12, 16, 20];

interface GeneratorModesSectionProps {
  language: string;
}

export default function GeneratorModesSection({ language }: GeneratorModesSectionProps) {
  const { isDarkMode } = useContext(ThemeContext);
  const linkClass = isDarkMode
    ? 'inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-[#374151] bg-[#23272f] px-4 py-2 text-[15px] font-semibold text-[#d7f2ff] transition-colors hover:border-[#38beff] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38beff]'
    : 'inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-[#D1E9FF] bg-[#F7FCFF] px-4 py-2 text-[15px] font-semibold text-[#2A4E63] transition-colors hover:border-[#2A4E63] hover:bg-[#E5F6FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2A4E63]';

  return (
    <section
      id="generator-modes"
      aria-labelledby="generator-modes-title"
      className="w-full max-w-6xl mx-auto my-8 px-4 lg:px-8"
    >
      <div className={`rounded-2xl border ${isDarkMode ? 'border-[#374151] bg-[#1c1c1c]' : 'border-[#E5F6FF] bg-white'} shadow p-6 lg:p-8`}>
        <h2
          id="generator-modes-title"
          className={`text-[22px] lg:text-[28px] font-bold mb-2 ${isDarkMode ? 'text-[#e0e0e0]' : 'text-[#071016]'}`}
        >
          {t('generator_modes_title', language)}
        </h2>
        <p className={`text-[16px] leading-relaxed ${isDarkMode ? 'text-[#b0b0b0]' : 'text-[#4B5563]'}`}>
          {t('generator_modes_intro', language)}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <a href="?mode=words#generator" className={linkClass}>
            {t('generator_modes_words', language)}
          </a>
          <a href="?mode=pin#generator" className={linkClass}>
            {t('generator_modes_pin', language)}
          </a>
          {LENGTH_PRESETS.map((length) => (
            <a key={length} href={`?mode=chars&length=${length}#generator`} className={linkClass}>
              {t('generator_modes_chars_preset', language, { length })}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

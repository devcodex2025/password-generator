// Pure generation logic: no React, no crypto, no network, so it can be tested with a seeded randomIndex.
// Delegates to the shared framework-independent core (src/lib/password-core.mjs) so UI and CLI
// generation cannot drift apart. UI-specific exports (DEFAULT_LENGTHS, withModeLength,
// generationEventParams, planGenerationEvent) stay here.

import { CHARACTER_SETS, STANDARDS, LIMITS, generate } from '../../lib/password-core.mjs';

/** @typedef {'chars' | 'words' | 'pin'} GeneratorMode */
/**
 * @typedef {{
 *   mode: GeneratorMode,
 *   passwordLength: number,
 *   selectedCharacterSets: string[],
 *   selectedStandard: string,
 *   separator: string,
 *   capitalize: boolean,
 * }} GeneratorRules
 */

export { CHARACTER_SETS };

/** @type {Record<string, { minLength: number, requiredSets: string[] }>} */
export const PASSWORD_STANDARDS = {
  nist: { minLength: STANDARDS.nist.minLength, requiredSets: [...STANDARDS.nist.requiredSets] },
  pci: { minLength: STANDARDS.pci.minLength, requiredSets: [...STANDARDS.pci.requiredSets] },
  custom: { minLength: STANDARDS.custom.minLength, requiredSets: [] },
};

/** Each mode keeps its own slider value. @type {Record<GeneratorMode, number>} */
export const DEFAULT_LENGTHS = { chars: 12, words: 4, pin: 6 };

/**
 * @param {Record<GeneratorMode, number>} lengths
 * @param {GeneratorMode} mode
 * @param {number} length
 * @returns {Record<GeneratorMode, number>}
 */
export function withModeLength(lengths, mode, length) {
  return { ...lengths, [mode]: length };
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * Length in slider units: characters for chars/PIN, word count for words.
 * @param {GeneratorRules} rules
 */
export function effectiveLength(rules) {
  if (rules.mode === 'pin') return clamp(rules.passwordLength, LIMITS.pinMin, LIMITS.pinMax);
  if (rules.mode === 'words') return clamp(rules.passwordLength, LIMITS.wordsMin, LIMITS.wordsMax);
  return Math.max(rules.passwordLength, PASSWORD_STANDARDS[rules.selectedStandard].minLength);
}

/**
 * Builds one password; '' when it cannot be built (no character set, or words mode without a wordlist).
 * @param {GeneratorRules} rules
 * @param {string[] | null} words
 * @param {(max: number) => number} [randomIndex] optional deterministic test seam; omit to use the core CSPRNG
 * @returns {string}
 */
export function buildPassword(rules, words, randomIndex) {
  if (!rules.selectedCharacterSets || rules.selectedCharacterSets.length === 0) return '';
  if (rules.mode === 'words' && (!words || words.length === 0)) return '';
  const length = effectiveLength(rules);
  const res = generate(
    {
      mode: rules.mode,
      passwordLength: length,
      selectedCharacterSets: rules.selectedCharacterSets,
      selectedStandard: rules.selectedStandard,
      separator: rules.separator,
      capitalize: rules.capitalize,
      count: 1,
      words: rules.mode === 'words' ? words : null,
    },
    randomIndex,
  );
  if (!res.ok) return '';
  return res.passwords[0];
}

/**
 * GA params shared by every generation event. No password content is included.
 * @param {GeneratorRules} rules
 * @param {string} sample a generated password, used only for its character length
 * @param {string} language
 */
export function generationEventParams(rules, sample, language) {
  return {
    mode: rules.mode,
    length: effectiveLength(rules),
    char_length: sample.length,
    ...(rules.mode === 'chars' ? { standard: rules.selectedStandard } : {}),
    ui_language: language,
    surface: 'home',
  };
}

/**
 * Which GA event a list update should send.
 * - first generation or quantity increase: passwords_generated_batch, count = rows added
 * - rule change (same quantity): passwords_regenerated, count = list size
 * - quantity decrease or failed generation: none
 * @param {{ previousQuantity: number, nextQuantity: number, generated: string[], rules: GeneratorRules, language: string }} input
 * @returns {{ name: string, params: Record<string, string | number> } | null}
 */
export function planGenerationEvent({ previousQuantity, nextQuantity, generated, rules, language }) {
  if (generated.length === 0 || generated.some((p) => !p)) return null;
  if (nextQuantity < previousQuantity) return null;
  const name = nextQuantity > previousQuantity ? 'passwords_generated_batch' : 'passwords_regenerated';
  return { name, params: { count: generated.length, ...generationEventParams(rules, generated[0], language) } };
}

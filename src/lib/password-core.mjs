// Shared, framework-independent password generation core.
// Usable in Node.js 22 (via globalThis.crypto, webcrypto) and in browsers.
// No dependencies, no network, no persistence.

/** @typedef {'chars' | 'words' | 'pin'} GeneratorMode */

export const CHARACTER_SETS = Object.freeze({
  'A-Z': 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  'a-z': 'abcdefghijklmnopqrstuvwxyz',
  '0-9': '0123456789',
  '#$%': '!@#$%^&*()',
});

export const STANDARDS = Object.freeze({
  nist: Object.freeze({ minLength: 8, requiredSets: ['A-Z', 'a-z', '0-9', '#$%'], label: 'nist' }),
  pci: Object.freeze({ minLength: 12, requiredSets: ['A-Z', 'a-z', '0-9', '#$%'], label: 'pci' }),
  custom: Object.freeze({ minLength: 4, requiredSets: [], label: 'custom' }),
});

// Bounded inputs, consistent with the UI limits (chars) and word-count bounds.
export const LIMITS = Object.freeze({
  minLength: 4,
  maxLength: 100,
  maxCount: 100,
  pinMin: 4,
  pinMax: 12,
  wordsMin: 3,
  wordsMax: 8,
  recommendedLength: 20,
});

export const ERROR_CODES = Object.freeze({
  INVALID_INPUT: 'invalid_input',
  UNKNOWN_SET: 'unknown_set',
  UNKNOWN_STANDARD: 'unknown_standard',
  EMPTY_ALPHABET: 'empty_alphabet',
  MISSING_CRYPTO: 'missing_crypto',
  WORDLIST_MISSING: 'wordlist_missing',
  WORDLIST_INVALID: 'wordlist_invalid',
  IMPOSSIBLE_POLICY: 'impossible_policy',
});

export const MAX_RANDOM_UINT32 = 0x100000000; // 2^32, the range of a Uint32 value

// Rejection sampling: discard values >= largest multiple of max below 2^32
// so every index is equally likely.
function randomIntFromUint32(max, draw) {
  if (!Number.isInteger(max) || max <= 0) return null;
  const limit = Math.floor(MAX_RANDOM_UINT32 / max) * max;
  for (;;) {
    const v = draw();
    if (v < limit) return v % max;
  }
}

function defaultDraw() {
  const c = globalThis.crypto;
  if (!c || typeof c.getRandomValues !== 'function') return null;
  return () => {
    const buf = new Uint32Array(1);
    c.getRandomValues(buf);
    return buf[0];
  };
}

/**
 * Validate and normalize generator options.
 * Returns { ok: true, rules } or { ok: false, code, message }.
 */
export function validateRules(raw) {
  if (raw === null || typeof raw !== 'object') {
    return { ok: false, code: ERROR_CODES.INVALID_INPUT, message: 'options must be an object' };
  }
  const mode = raw.mode ?? 'chars';
  if (!['chars', 'words', 'pin'].includes(mode)) {
    return { ok: false, code: ERROR_CODES.INVALID_INPUT, message: 'unknown mode' };
  }
  const standard = raw.selectedStandard ?? 'custom';
  if (!Object.hasOwn(STANDARDS, standard)) {
    return { ok: false, code: ERROR_CODES.UNKNOWN_STANDARD, message: 'unknown standard' };
  }
  const sets = raw.selectedCharacterSets;
  if (!Array.isArray(sets) || sets.length === 0) {
    return { ok: false, code: ERROR_CODES.EMPTY_ALPHABET, message: 'no character sets selected' };
  }
  for (const s of sets) {
    if (!Object.hasOwn(CHARACTER_SETS, s)) {
      return { ok: false, code: ERROR_CODES.UNKNOWN_SET, message: `unknown character set: ${s}` };
    }
  }
  const length = raw.passwordLength;
  if (typeof length !== 'number' || !Number.isFinite(length) || !Number.isInteger(length) || length < 0) {
    return { ok: false, code: ERROR_CODES.INVALID_INPUT, message: 'length must be an integer >= 0' };
  }
  const count = raw.count ?? 1;
  if (typeof count !== 'number' || !Number.isInteger(count) || count < 1 || count > LIMITS.maxCount) {
    return { ok: false, code: ERROR_CODES.INVALID_INPUT, message: `count must be an integer 1..${LIMITS.maxCount}` };
  }
  const separator = typeof raw.separator === 'string' && raw.separator.length > 0 && raw.separator.length <= 8
    ? raw.separator
    : '-';
  const capitalize = Boolean(raw.capitalize);
  const words = raw.words;
  if (mode === 'words') {
    if (!Array.isArray(words) || words.length === 0) {
      return { ok: false, code: ERROR_CODES.WORDLIST_MISSING, message: 'words mode requires a wordlist' };
    }
    if (words.some((w) => typeof w !== 'string' || w.length === 0)) {
      return { ok: false, code: ERROR_CODES.WORDLIST_INVALID, message: 'wordlist contains empty words' };
    }
  }

  const std = STANDARDS[standard];
  if (mode === 'chars') {
    if (length < std.minLength) {
      return { ok: false, code: ERROR_CODES.IMPOSSIBLE_POLICY, message: 'length below policy minimum' };
    }
    if (length > LIMITS.maxLength) {
      return { ok: false, code: ERROR_CODES.INVALID_INPUT, message: `length must be <= ${LIMITS.maxLength}` };
    }
    if (std.requiredSets.length > 0 && length < std.requiredSets.length) {
      return { ok: false, code: ERROR_CODES.IMPOSSIBLE_POLICY, message: 'length cannot cover every required class' };
    }
  }
  if (mode === 'pin' && (length < LIMITS.pinMin || length > LIMITS.pinMax)) {
    return { ok: false, code: ERROR_CODES.INVALID_INPUT, message: `pin length must be ${LIMITS.pinMin}..${LIMITS.pinMax}` };
  }
  if (mode === 'words' && (length < LIMITS.wordsMin || length > LIMITS.wordsMax)) {
    return { ok: false, code: ERROR_CODES.INVALID_INPUT, message: `words count must be ${LIMITS.wordsMin}..${LIMITS.wordsMax}` };
  }

  return { ok: true, rules: { mode, selectedStandard: standard, passwordLength: length, selectedCharacterSets: [...sets], separator, capitalize, count, words: mode === 'words' ? [...words] : null } };
}

function effectiveLength(rules) {
  if (rules.mode === 'pin' || rules.mode === 'words') return rules.passwordLength;
  const std = STANDARDS[rules.selectedStandard];
  return Math.max(rules.passwordLength, std.minLength);
}

function buildPassword(rules, words, randomIndex) {
  const length = effectiveLength(rules);
  if (rules.mode === 'pin') {
    let pin = '';
    for (let i = 0; i < length; i++) pin += String(randomIndex(10));
    return pin;
  }
  if (rules.mode === 'words') {
    const picked = [];
    for (let i = 0; i < length; i++) picked.push(words[randomIndex(words.length)]);
    if (rules.capitalize && picked.length > 0) {
      const at = randomIndex(picked.length);
      picked[at] = picked[at].charAt(0).toUpperCase() + picked[at].slice(1);
    }
    return picked.join(rules.separator);
  }
  const pool = rules.selectedCharacterSets.map((set) => CHARACTER_SETS[set]).join('');
  if (pool.length === 0) return '';
  const std = STANDARDS[rules.selectedStandard];
  const chars = [];
  // Ensure each required class is present (requiredSets); custom policy has no such coverage requirement.
  for (const setName of std.requiredSets) {
    const set = CHARACTER_SETS[setName];
    chars.push(set.charAt(randomIndex(set.length)));
  }
  while (chars.length < length) chars.push(pool.charAt(randomIndex(pool.length)));
  // Fisher-Yates shuffle for positional uniformity
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

/**
 * Generate `count` passwords.
 * @param {object} raw options (see validateRules)
 * @param {(max: number) => number} [randomIndex] optional deterministic test seam
 * @returns {{ ok: boolean, code?: string, message?: string, passwords?: string[], length?: number, count?: number }}
 */
export function generate(raw, randomIndex) {
  const validated = validateRules(raw);
  if (!validated.ok) return { ok: false, code: validated.code, message: validated.message };
  const rules = validated.rules;
  let draw;
  if (typeof randomIndex === 'function') {
    draw = randomIndex;
  } else {
    const adapter = defaultDraw();
    if (adapter === null) return { ok: false, code: ERROR_CODES.MISSING_CRYPTO, message: 'CSPRNG is unavailable' };
    draw = (max) => randomIntFromUint32(max, adapter);
  }
  const passwords = [];
  for (let i = 0; i < rules.count; i++) {
    const p = buildPassword(rules, rules.words, draw);
    if (!p) return { ok: false, code: ERROR_CODES.EMPTY_ALPHABET, message: 'could not build any password' };
    passwords.push(p);
  }
  return { ok: true, passwords, length: effectiveLength(rules), count: rules.count };
}

export function effectiveLengthOf(rules) {
  return effectiveLength(rules);
}

// Local password-generation runner.
// Usage: node scripts/generate-password.mjs [options]
// Options: --length N --count N --standard custom|nist|pci --sets A-Z,a-z,0-9,#$% \
//          --mode chars|words|pin --words-file PATH --words <list> --separator STR \
//          --capitalize --out PATH --plaintext --force
// Output:
//   Default (redacted): prints metadata only, never passwords.
//   --plaintext: prints passwords (opt-in, explicit).
//   --out PATH: writes the passwords to a local file with restrictive permissions
//     (POSIX 0o600 on supported platforms) and a stable overwrite policy.
// Exit code 0 on success, 1 on validation/generation failure, 2 on out-of-range usage.
// Never touches network, never reads or writes the clipboard, never persists elsewhere.

import { readFileSync, writeFileSync, mkdirSync, chmodSync, existsSync, statSync } from 'node:fs';
import { dirname } from 'node:path';
import { generate, validateRules, ERROR_CODES, LIMITS } from '../src/lib/password-core.mjs';

const args = process.argv.slice(2);

function parseArgs(argv) {
  const opts = {
    length: 20,
    count: 1,
    standard: 'custom',
    sets: ['A-Z', 'a-z', '0-9', '#$%'],
    mode: 'chars',
    separator: '-',
    capitalize: false,
    words: null,
    wordsFile: null,
    out: null,
    plaintext: false,
    force: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => argv[++i];
    if (a === '--length') opts.length = Number(next());
    else if (a === '--count') opts.count = Number(next());
    else if (a === '--standard') opts.standard = next();
    else if (a === '--sets') opts.sets = String(next()).split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--mode') opts.mode = next();
    else if (a === '--separator') opts.separator = next();
    else if (a === '--capitalize') opts.capitalize = true;
    else if (a === '--words') opts.words = String(next()).split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--words-file') opts.wordsFile = next();
    else if (a === '--out') opts.out = next();
    else if (a === '--plaintext') opts.plaintext = true;
    else if (a === '--force') opts.force = true;
    else if (a === '--help' || a === '-h') {
      printHelp();
      return { help: true };
    } else {
      return { error: `unknown option: ${a}` };
    }
  }
  return { opts };
}

function printHelp() {
  console.log(`Usage: node scripts/generate-password.mjs [options]

Options: --length N --count N --standard custom|nist|pci --sets A-Z,a-z,0-9,#$%
         --mode chars|words|pin --words a,b,c --words-file PATH --separator STR
         --capitalize --out PATH --plaintext --force

Output is redacted by default; --plaintext prints passwords explicitly.
--out writes passwords to a local file (restricted permissions, no overwrite by default).
`);
}

function readWords(opts) {
  if (opts.words) return opts.words;
  if (opts.wordsFile) {
    const raw = readFileSync(opts.wordsFile, 'utf8');
    return raw.split(/\s+|,|;/).map((s) => s.trim()).filter(Boolean);
  }
  return null;
}

function restrictive(path) {
  // Best-effort restrictive permissions: POSIX 0o600, best-effort on Windows
  // (chmod is a no-op on some platforms; still avoid world-readability by
  // not using chmod where unavailable).
  try {
    chmodSync(path, 0o600);
  } catch {
    // unsupported platform: leave as-is; caller should manage ACLs explicitly
  }
}

function main() {
  const parsed = parseArgs(args);
  if (parsed.help) return 0;
  if (parsed.error) {
    console.error(`Error: ${parsed.error}`);
    return 2;
  }
  const opts = parsed.opts;
  if (!Number.isInteger(opts.length) || opts.length < 1) {
    console.error('Error: --length must be a positive integer');
    return 2;
  }
  if (!Number.isInteger(opts.count) || opts.count < 1 || opts.count > LIMITS.maxCount) {
    console.error(`Error: --count must be 1..${LIMITS.maxCount}`);
    return 2;
  }
  if (opts.mode === 'words') {
    opts.words = readWords(opts);
  }

  const result = generate({
    mode: opts.mode,
    passwordLength: opts.length,
    selectedStandard: opts.standard,
    selectedCharacterSets: opts.sets,
    count: opts.count,
    separator: opts.separator,
    capitalize: opts.capitalize,
    words: opts.words,
  });

  if (!result.ok) {
    console.error(`Error [${result.code}]: ${result.message}`);
    return 1;
  }

  // Secret-delivery contract:
  //  - default: redacted summary (never prints passwords)
  //  - --out:  writes passwords to a local file with restrictive permissions
  //  - --plaintext: prints passwords (opt-in, explicit)
  if (opts.out) {
    if (existsSync(opts.out) && !opts.force) {
      console.error(`Error [out_exists]: refusing to overwrite ${opts.out}; use --force to overwrite or a new path`);
      return 1;
    }
    mkdirSync(dirname(opts.out), { recursive: true });
    writeFileSync(opts.out, result.passwords.join('\n'), { mode: 0o600, encoding: 'utf8' });
    restrictive(opts.out);
    console.log(`Wrote ${result.passwords.length} password(s) of length ${result.length} to ${opts.out} (restrictive permissions).`);
    return 0;
  }
  if (opts.plaintext) {
    for (const p of result.passwords) console.log(p);
    return 0;
  }
  console.log(`Redacted: ${result.count} password(s), length ${result.length}, standard ${opts.standard}, mode ${opts.mode}, sets ${opts.sets.join(',')}.`);
  return 0;
}

process.exitCode = main();

---
name: generate-password
description: Generate passwords locally with the shared CSPRNG-backed core. Trigger when the user asks to generate a password, create a strong password, make a random password, or build password material. Uses the repo's reviewed shared core; never invents or fabricates a password in prose.
---

# generate-password

Local, CSPRNG-backed password generation. No network, no storage, no clipboard access.

## When to use

- User asks to generate/create a password (any length, standard, or character policy).
- User needs password material for a demo, test, or local fixture (use synthetic values only).

Do **not** use this to: invent "strong" passwords in prose, read real credentials, or paste passwords into chat/commits.

## Prerequisites

- Node.js 22 or later (uses `globalThis.crypto` / Web Crypto; no dependencies).
- Repository checkout (or the shared core at `src/lib/password-core.mjs`).

## Invocation triggers

Phrases such as "generate a password", "make a strong password", "random password", "build a password".

## Commands

CLI (default redacted):

```sh
node scripts/generate-password.mjs --length 20 --standard nist --sets A-Z,a-z,0-9,#$%
```

Library (Node, ESM):

```js
import { generate, validateRules, ERROR_CODES } from './src/lib/password-core.mjs';
const result = generate({ mode: 'chars', passwordLength: 20, selectedStandard: 'nist', selectedCharacterSets: ['A-Z','a-z','0-9','#$%'], count: 1 });
```

## Options

| Flag | Meaning |
| --- | --- |
| `--length N` | characters (chars/pin) or word count (words), 4..100; pin 4..12; words 3..8 |
| `--count N` | 1..100 |
| `--standard custom|nist|pci` | policy target (NIST 8 / PCI 12 / custom) |
| `--sets A-Z,a-z,0-9,#$%` | allowed character sets |
| `--mode chars|words|pin` | kind of password |
| `--words a,b,c` or `--words-file PATH` | wordlist for words mode |
| `--separator STR` | separator for words mode |
| `--capitalize` | title-case words |
| `--out PATH` | write passwords locally, restrictive permissions, no overwrite by default (`--force` overrides) |
| `--plaintext` | print passwords (opt-in; exposes them to tool/model history) |
| `--force` | allow overwriting an existing `--out` file |

## Output contract (secret delivery)

- Default output is redacted metadata only: mode, length, standard, sets, count. Never prints passwords.
- `--out PATH` writes passwords to a local file with `mode 0o600` (POSIX) and refuses to overwrite silently. Best-effort on Windows; verify ACLs explicitly.
- `--plaintext` prints passwords to stdout: explicitly opt-in and exposed to tool/model history. Do not use unless the user explicitly asks for plaintext.
- Never commit outputs, never print real passwords in logs, commits, screenshots, or issues.

## Failure handling

- Exit 0: success. Exit 1: validation/generation failure (machine-readable `code` such as `invalid_input`, `unknown_set`, `missing_crypto`). Exit 2: out-of-range usage.
- If `missing_crypto` is reported, do not fall back to seeded/test randomness; report the failure.
- Remove temporary output when finished (`--out` files).

## Examples

```sh
# Redacted metadata (default)
node scripts/generate-password.mjs --length 20 --standard nist

# Write to a local file
node scripts/generate-password.mjs --length 24 --standard pci --out C:\Users\karbi\AppData\Local\Temp\opencode\result.txt

# Explicit plaintext (opt-in)
node scripts/generate-password.mjs --length 16 --plaintext
```

## Installation (pinned revision)

```sh
git clone https://github.com/devcodex2025/password-generator.git
cd password-generator
git checkout <pinned-tag-or-commit>   # e.g. vX.Y.Z or a full commit SHA
```

Verify: `npm test` (Node 22).

## Ukrainian quick start

```sh
node scripts/generate-password.mjs --length 20 --standard nist
```

Результат пишеться у redacted metadata за замовчуванням. Файл `--out` отримує обмежені права (0o600). Plaintext — лише за явним `--plaintext`. Не зберігайте ніколи в git або в публічних файлах.

## Notes

- Use the reviewed shared core only. Do not duplicate the algorithm in prose, in a second implementation, or in a UI refactor.
- Do not send passwords to any network service; local generation needs no network.

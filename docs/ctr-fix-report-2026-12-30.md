# CTR metadata fixes (2026-12-30)

Branch: `codex/ctr-fix-2026-12-29`

## P0 completed

- `buildMetaDescription` no longer cuts a sentence at an arbitrary character or word boundary. Descriptions longer than 155 characters are reduced to the last complete sentence that fits; a single long sentence is left intact so audit flags it instead of shipping a broken snippet.
- `buildMetaTitle` no longer appends `| generatepasswordto.me`. It strips an existing brand suffix, enforces 60 characters for Latin titles and 50 visual width units for CJK titles, and backs off to a word boundary when truncating.
- Fixed `v4. 0` to `v4.0` in all PCI DSS and team password policy locales.
- Rewrote the requested English snippets (NIST, passphrase, PCI DSS, how-to, breach, best managers, secure generator) and fixed truncated or duplicated descriptions in other locales.
- Replaced `intro.slice(0, 158)` legal meta descriptions with complete localized descriptions.
- Removed brand suffixes and shortened over-wide CJK titles; fixed dangling title endings.
- Regenerated `docs/content-articles-export.json` and `docs/content-agent-output.sample.json` from `ARTICLE_CATALOG`.
- Added metadata quality checks to `seo-metadata.test.ts`, `article-metadata.test.ts`, and `scripts/lib/seo-live-audit-core.mjs` (including unit tests in `seo-live-audit.test.mjs`): dangling endings, duplicate sentences, `v4. 0`, CJK visual width, title word boundaries, and home title brand suffix.

## P1 completed

Updated title and description for:

- `/en`, `/uk`, `/ru`, `/zh`, `/ja`
- `/en/guides/nist-800-63b-password-rules`
- `/en/guides/passphrase-vs-password-entropy`
- `/en/guides/pci-dss-password-requirements`
- `/en/best-password-managers-2026`
- `/ja/guides/pci-dss-password-requirements`

The `/zh` description was extended by a clause to meet the existing 70-character CJK minimum; the `/ja` PCI DSS description was extended by one word to meet the same minimum.

## Verification

- `npm test`: 118 passed
- `npm run test:components`: 25 files, 136 tests passed
- `npm run seo:locales`: passed
- `npm run content:validate`: 144 records, 0 errors, 1 existing warning
- `npm run build`: passed
- Local `node scripts/seo-live-audit.mjs --base http://localhost:3124`: 240/240 passed, 0 issues
- `npm run secrets:scan`: no leaks found

## Blocker: production database re-seed

Production metadata sync is not completed. The environment has no production database credentials or content sync token (`DATABASE_URL`, `SUPABASE_DB_URL`, `MONGODB_URI`, or `CONTENT_HEALTH_TOKEN` are not set; `.env.local` only contains affiliate settings). Re-seeding requires owner access. Production should still be treated as stale until the owner seeds from `docs/content-articles-export.json` and re-runs the live audit against `https://www.generatepasswordto.me`.

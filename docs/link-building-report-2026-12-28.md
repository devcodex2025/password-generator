# Link-building campaign report (2026-12-28)

## Summary

- Target site: `https://www.generatepasswordto.me` (niche: password security and privacy; brand: Generate Password To Me).
- Active log: [`link_building_results.json`](../link_building_results.json) (39 records, validated with `npm run links:validate`).
- Legacy log: [`docs/link-building-tracking.json`](link-building-tracking.json), marked as frozen in [`docs/link-building-tracking.LEGACY.md`](link-building-tracking.LEGACY.md).
- Budget for this run: 15 selected donors (minimum relevance 6/10).
- Live submissions made in this run: **0**.
- Existing confirmed placements (migrated, not new): 11 records on 2 referring domains.
  - `tools.org.ua`: 1 review page record, `dofollow`, HTTP 200 (covers multiple locale links).
  - `telegra.ph`: 10 article records, `nofollow`, HTTP 200.
- Failed legacy attempts: 2 (`write.as`, `viesearch.com`).
- Skipped legacy/internal records: 11 (campaign notes, blocked directories, Firsto account without a public listing).

## Blockers

`[x] RESOLVED 2026-12-29: production deploy done.` The release was pushed to `origin/next` and Vercel Production deployment succeeded. Production now returns `<meta name="robots" content="index, follow">` and a self-canonical URL for `/uk/guides/*` (12/12 checked). The live audit still has 51 guide metadata length failures caused by stale DB content awaiting an owner re-seed, not indexation; the Ukrainian guides themselves are indexable.

`[~] BLOCKED: operator needed for accounts and anti-bot checks.` The selected donors need an existing account, GitHub OAuth, or editorial email outreach; several of them showed CAPTCHA or bot protection during the 2026-11-02 audit (SaaSHub, dev.to, etc.). Per the skill and task rules, CAPTCHA/SMS/ID checks were not bypassed, so live submissions were not attempted.

The operator should work through the candidate list below when available, log each real attempt with `status: pending`/`success`/`failed`/`skipped`, and verify every live URL before counting it. Ideally wait for the owner's DB re-seed so guide metadata is final before outreach.

## Selected candidates (15, status `candidate`)

Scoring: topic 0-4 + audience 0-3 + link quality 0-2 + friction 0-1.

| ID | Donor | Type | Score | Requirements | Expected rel | Target URL |
| --- | --- | --- | --- | --- | --- | --- |
| S02 | [PrivacyTools](https://www.privacytools.io/) | directory/editorial | 8 | Editorial/contact submission, human review, no fee | unknown | `/en/guides/secure-password-generator-guide` |
| S03 | [awesome-privacy](https://github.com/Lissy93/awesome-privacy) | awesome list | 8 | One-line GitHub PR following contribution guide; GitHub account | nofollow | `/en/guides/secure-password-generator-guide` |
| S06 | [SaaSHub](https://www.saashub.com/) | directory | 6 | Free vendor listing, account; possible CAPTCHA | nofollow | `/en` |
| S16 | [DevHunt](https://devhunt.org/) | launch platform | 6 | GitHub OAuth, free launch | nofollow | `/en` |
| S21 | [Indie Hackers](https://www.indiehackers.com/) | community | 6 | Account, Show IH story post | nofollow | `/en/password-statistics-2026` |
| S22 | [Hacker News Show](https://news.ycombinator.com/show) | community | 7 | Account, single Show HN post | nofollow | `/en/guides/secure-password-generator-guide` |
| S23 | [dev.to](https://dev.to/) | blog | 8 | Account, original article with canonical; possible reCAPTCHA | nofollow | `/en/guides/how-to-create-strong-passwords` |
| S24 | [Hashnode](https://hashnode.com/) | blog | 8 | Account, original canonical article | nofollow | `/en/guides/nist-800-63b-password-rules` |
| S27 | [DOU.ua](https://dou.ua/) | community blog | 7 | Account, original Ukrainian technical post | nofollow | `/uk/guides/how-to-create-strong-passwords` |
| S28 | [Dev.ua](https://dev.ua/) | media outreach | 8 | Editorial email pitch, owner approval for outreach | unknown | `/uk/password-statistics-2026` |
| S29 | [AIN.ua](https://ain.ua/) | media outreach | 6 | Editorial email pitch, owner approval for outreach | unknown | `/uk/guides/secure-password-generator-guide` |
| S30 | [Speka.media](https://speka.media/) | media outreach | 6 | Editorial email pitch, owner approval for outreach | unknown | `/uk/guides/password-manager-vs-manual-storage` |
| S37 | [Security StackExchange](https://security.stackexchange.com/) | Q&A | 8 | Account, answer existing on-topic questions with affiliation disclosure | nofollow | `/en/password-statistics-2026` |
| S31 | [r/passwords](https://www.reddit.com/r/passwords/) | forum | 8 | Account, answer existing threads per subreddit rules | nofollow | `/en/guides/passphrase-vs-password-entropy` |
| S32 | [r/privacy](https://www.reddit.com/r/privacy/) | forum | 8 | Account, strict self-promotion rules, disclosure | nofollow | `/en/guides/secure-password-generator-guide` |

Excluded: login-only/paid-only listings, reciprocal-only directories, link farms, duplicate `telegra.ph`/`tools.org.ua` domains, and donors below relevance 6.

## Anchor plan

- Branded/descriptive anchors are used once each across the 15 candidates; no exact-match anchor appears more than twice.
- Draft texts are prepared in [`docs/link-building-drafts-2026-12-28.md`](link-building-drafts-2026-12-28.md). They are written from public documentation and the site's own dataset, not from hands-on lab tests.

## Next actions after owner deploy

1. `[x]` Re-run the live audit on production to confirm `/uk/guides/*` is indexable: 12/12 pass; full audit 189/240 pending DB re-seed.
2. `[x]` Re-check the two existing domains and confirm the 11 migrated placements still resolve: all 200, `noindex=false`, link present.
3. Operator completes account/CAPTCHA steps and publishes the prepared drafts, appending one validated record per attempt.
4. Re-verify every `posted_url` for HTTP 2xx, indexability and link `rel`; only then change `status` to `success`.
5. Write a fresh report with actual attempts and new referring domains.

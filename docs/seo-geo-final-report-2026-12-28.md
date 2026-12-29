# Звіт про виконання SEO/GEO/link-building завдання (2026-12-28)

## Виконано

- Етап 0: створено гілку `codex/seo-geo-2026-12-28`, baseline-тести, закомічено аудит і завдання (`30ae794`, `b51384a`).
- Етап 1 (P0): `/uk/guides/*` більше не `noindex`, canonical/hreflang/sitemap узгоджено, нормалізація `ua/uk` у репозиторії та `buildGuideMetadata` (`8540be2`, `bbc89b4`).
- Етап 2: title <= 60 і description у межах для всіх 240 URL, без дублів; локальний crawl 240/240 без порушень (`111801b`, `ede34ba`).
- Етап 3: `og:image` і `twitter` metadata для 60 статичних сторінок через shared helper (`ff946e5`, `7f7f987`).
- Етап 4: прибрано дубль `BreadcrumbList`, виправлено `Organization.logo`, `Product.image`, `Article.image/mainEntityOfPage` (`9337032`, `70cb608`).
- Етап 5: `llms.txt` переписано на 12 мов, `/en` canonical, 12 гайдів, без `/ua` і хибних чисел; опубліковано очищені `public/skills/*`; перевірка GEO-посилань 20/20 (`cdbd1a2`, `ca4b094`).
- Етап 6: 4 перевірені джерела на гайд (EN/UK, 19 URL), секція References і `citation`; блок «How we evaluated» на порівнянні з датою/критеріями; `/about#editorial`, byline/author URL; дати синхронізовано (`f71e182`, `379f588`, `018aef4`, `62189a2`). Публічна авторська ідентичність — `[~] BLOCKED`.
- Етап 7: `scripts/seo-live-audit.mjs`, спільна логіка перевірок, `npm run seo:live-audit`, офлайн-тести (`1a9043f`, `8bacc11`).
- Етап 8: оновлено manifest, видалено дубль `site.webmanifest`, виправлено README, `audit-output` позначено як застарілий (`8514ec4`, `27e191e`). CWV — `[~] BLOCKED: PageSpeed API quota`.
- Етап 9: мігровано legacy-лог у `link_building_results.json`, 15 кандидатів зі score 6-8, 15 драфтів, валідатор + тест (`4caae8f`, `1935896`, `029d777`). Подання — `[~] BLOCKED: оператор для акаунтів/CAPTCHA/outreach` (деплой етапу 1 виконано 2026-12-29).
- Етап 10: фінальні тести, build, локальний live-аудит 240/240, перевірка редиректів, `llms.txt`, свіжий pre-deploy GSC baseline; гілку запушено в `origin/codex/seo-geo-2026-12-28` і `origin/next`, Vercel production deployment успішний; прод live-аудит після деплою 189/240 (51 metadata issue через старий DB re-seed); `npm run indexnow` і GSC sitemap submit виконано.
- Етап 11 (план 2026-12-29, етап 1, локально): додано `content:export` на `tsx`, перегенеровано `docs/content-articles-export.json` і `docs/content-agent-output.sample.json` з `ARTICLE_CATALOG` (144 записи, `updatedAt: 2026-12-28`); seed-скрипти й `content:validate` за замовчуванням читають новий export; валідатор приведено до лімітів live-аудиту (title 1-60, description 70-90 для zh/ja і 120-160 для решти, довжини — errors); додано тести на ліміти, синхронність export/sample і негативні кейси валідатора (`be16703`). Етап 2 (прод-БД) не виконувався: немає `CONTENT_HEALTH_TOKEN`/доступу локально й явного дозволу власника на запис.

## Тести

- `npm test`: 114 pass / 0 fail.
- `npm run test:components`: 24 files / 128 tests passed (final run).
- `npm run seo:locales`: passed (12 locales, 240 URLs).
- `npm run content:validate`: passed.
- `npm run links:validate`: passed (39 records: 11 success, 2 failed, 11 skipped, 15 candidate).
- `npm run build`: passed.
- `npm run secrets:scan`: gitleaks scanned 404 commits, no leaks found.
- `npm run seo:live-audit -- --base http://localhost:3100`: 240 URLs, 240 passed, 0 failed, 0 issues.
- Локально: 12 `/uk/guides/*` — 0 failures; `/` -> 301 `/en`, `/ua` -> 301 `/uk`, `/ua/guides/...` -> 301 `/uk/guides/...`, `/EN` -> 404; `llms.txt` same-origin links 18 checked, 0 failures; `robots.txt`, `.well-known/ai.txt`, `sitemap.xml` -> 200.
- Прод-редиректи: `http://generatepasswordto.me/` -> 308 https apex -> 301 `https://www.generatepasswordto.me/` -> `/en`; `/ua` -> 301 `/uk`; `/EN` -> 404.
- GSC (`npm run gsc`, 28 днів, 2026-12-01..2026-12-29): 12 clicks, 3 744 impressions, avg position 33.6; sitemap: 0 errors, 0 warnings; збережено `docs/gsc-baseline-2026-12-29.json` (pre-deploy); після деплою `npm run gsc -- --days=28 --submit` переподав sitemap через API (0 errors / 0 warnings).
- Прод live-аудит до деплою (історія): 3 passed / 237 failed / 519 issues (старий білд).
- Прод live-аудит після деплою (Vercel Production, 2026-12-29): **189 passed / 51 failed / 51 issues**. Усі 51 — metadata довжини на `/guides/*`: 30 `title too long`, 21 `description length` поза межами (zh 10, ja 8, en/pl/pt по 1). Це старі `seoTitle`/`seoDescription` у прод-БД (seed від 2026-11-07), а не код; локально всі 240 URL проходять. Потрібен re-seed БД власником.
- Прод 12 `/uk/guides/*`: 0 failures (HTTP 200, `index, follow`, self-canonical, `html lang="uk"`, `Article.inLanguage="uk"`); `llms.txt` same-origin links 18/18 -> 200; `/robots.txt`, `/.well-known/ai.txt`, `/sitemap.xml`, `/manifest.json` -> 200.
- `npm run indexnow`: HTTP 200 OK (240 URLs).
- Повторний прогін після етапу 1 плану 2026-12-29: `npm test` -> 116 pass / 0 fail; `npm run test:components` -> 25 files / 131 pass; `npm run seo:locales` -> OK; `npm run content:validate` -> 144 records, 0 errors, 0 warnings; `npm run build` -> OK; `npm run secrets:scan` -> 408 commits scanned, no leaks found.

## Коміти (запушені в `origin/codex/seo-geo-2026-12-28` та `origin/next` 2026-12-29)

- `30ae794` — Add SEO/GEO audit and agent task list
- `b51384a` — Mark SEO/GEO stage 0 complete
- `8540be2` — Fix Ukrainian guide indexation metadata
- `bbc89b4` — Mark SEO/GEO stage 1 complete
- `111801b` — Tighten titles and descriptions across locales
- `ede34ba` — Mark SEO/GEO stage 2 complete
- `ff946e5` — Add Open Graph and Twitter metadata to static pages
- `7f7f987` — Mark SEO/GEO stage 3 complete
- `9337032` — Clean up structured data duplicates and gaps
- `70cb608` — Mark SEO/GEO stage 4 complete
- `cdbd1a2` — Update llms.txt facts and remove dead skill links
- `ca4b094` — Mark SEO/GEO stage 5 complete
- `f71e182` — Add authoritative sources to security guides
- `379f588` — Add comparison methodology
- `018aef4` — Add editorial transparency section
- `62189a2` — Mark SEO/GEO stage 6 complete except owner identity
- `1a9043f` — Add live SEO regression audit script
- `8bacc11` — Mark SEO/GEO stage 7 complete
- `8514ec4` — Clean up manifest and outdated SEO docs
- `27e191e` — Mark SEO/GEO stage 8 complete except CWV measurement
- `4caae8f` — Add link-building results validator
- `1935896` — Log link-building campaign results
- `029d777` — Mark SEO/GEO stage 9 complete except blocked submissions
- `42412c2` — Add SEO/GEO final report and GSC baseline
- `ecbdfdc` — Update SEO/GEO task progress and final report
- `f1e0853` — Note that SEO/GEO branch is pushed
- Stage 10: фінальний docs-коміт із результатами post-deploy перевірки (див. `git log`).

Усі коміти етапів 0–10 запушені в `origin/codex/seo-geo-2026-12-28` та `origin/next`; Vercel Production deployment успішний (деплой `ecbdfdc`/`f1e0853` о 13:02–13:04 UTC 2026-12-29).

Локальні коміти плану 2026-12-29 (не запушені, без деплою):

- `be16703` — Refresh guide seed metadata and enforce audit bounds
- Наступний docs-коміт — оновлення прогресу/звіту за результатами етапу 1.

## Що заблоковано / потрібно від власника

1. **Re-seed / міграція БД (головний блокер прод-аудиту).** Прод читає гайди з БД, де `seoTitle`/`seoDescription` ще старі (seed 2026-11-07), тому після деплою live-аудит 189/240: 51 guide page з 30 `title too long` і 21 `description length` (zh 10, ja 8, en/pl/pt по 1). Локально й у `src/content/articles` ці metadata виправлені. Етап 1 плану 2026-12-29 (`be16703`) підготував відтворюваний `content:export`, свіжі seed-файли (144 записи, `updatedAt: 2026-12-28`, `docs/content-articles-export.json` і дзеркало `docs/content-agent-output.sample.json`), дефолти seed/validate на новий export і жорсткі ліміти live-аудиту з тестами. Для етапу 2 потрібні явний дозвіл власника й доступ до прод-БД (`CONTENT_HEALTH_TOKEN` для `GET /api/content-health` + Mongo `POST /api/sync-content`, або `DATABASE_URL`/`SUPABASE_DB_URL` для Postgres з бекапом; локально токена/доступу немає). Після re-seed повторити `npm run seo:live-audit -- --base https://www.generatepasswordto.me` (очікується 240/240), перевірити 12 `/uk/guides/*` і `llms.txt`. Також перевірити, чи потрібна міграція `ua -> uk` у БД.
2. **Публічна авторська ідентичність** (ім'я/біо редактора) — рішення власника; зараз byline узгоджено як `Organization` з посиланням на `/about#editorial`.
3. **Link-building подання:** деплой уже виконано (12 `/uk/guides/*` на проді індексуються), але потрібен оператор для акаунтів/CAPTCHA/email-outreach. 15 кандидатів і 15 драфтів готові; жодних обхідних CAPTCHA/платних розміщень не було.
4. **CWV:** PageSpeed API HTTP 429 (денна квота вичерпана), GSC CWV не вимірювався; потрібен доступ/квота.
5. **GSC після деплою:** sitemap переподано через API (0 errors / 0 warnings), але власнику варто натиснути `Request indexing` для 12 `/uk/guides/*` та оновлених сторінок і повторити `npm run gsc`/`npm run gsc:baseline` після переобходу.
6. **`npm run indexnow`** — виконано 2026-12-29: HTTP 200 OK, 240 URLs.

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
- Етап 9: мігровано legacy-лог у `link_building_results.json`, 15 кандидатів зі score 6-8, 15 драфтів, валідатор + тест (`4caae8f`, `1935896`, `029d777`). Подання — `[~] BLOCKED: production not deployed + operator needed`.
- Етап 10: фінальні тести, build, локальний live-аудит 240/240, перевірка редиректів, `llms.txt`, свіжий pre-deploy GSC baseline; фінальні docs-коміти.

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
- GSC (`npm run gsc`, 28 днів, 2026-12-01..2026-12-29): 12 clicks, 3 744 impressions, avg position 33.6; sitemap: 0 errors, 0 warnings; збережено `docs/gsc-baseline-2026-12-29.json` (pre-deploy).
- Прод live-аудит до деплою: `[~] BLOCKED` — 3 passed / 237 failed / 519 issues (прод досі віддає старий білд; після деплою власник має повторити `npm run seo:live-audit -- --base https://www.generatepasswordto.me`).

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
- Stage 10: коміт із GSC baseline і цим звітом та фінальний docs-коміт `Update SEO/GEO task progress and final report` (див. `git log`).

## Що заблоковано / потрібно від власника

1. **Деплой гілки в прод.** Прод досі віддає старий білд: `/uk/guides/how-to-create-strong-passwords` має `noindex, follow` і canonical на `/en`; live-аудит до деплою 3/240. Після деплою повторити `npm run seo:live-audit -- --base https://www.generatepasswordto.me` і підтвердити 240/240, 12 `/uk/guides/*` `index, follow`, self-canonical, `html lang="uk"`, `Article.inLanguage="uk"`.
2. **Міграція `ua -> uk` у БД / re-seed контенту** (якщо прод читає Postgres/Mongo) — потрібен дозвіл власника; без цього зміни контенту з `src/content` можуть не з'явитися на проді.
3. **Публічна авторська ідентичність** (ім'я/біо редактора) — рішення власника; зараз byline узгоджено як `Organization` з посиланням на `/about#editorial`.
4. **Link-building подання:** потрібен деплой етапу 1 + оператор для акаунтів/CAPTCHA/email-outreach. 15 кандидатів і 15 драфтів готові; жодних обхідних CAPTCHA/платних розміщень не було.
5. **CWV:** PageSpeed API HTTP 429 (денна квота вичерпана), GSC CWV не вимірювався; потрібен доступ/квота.
6. **GSC після деплою:** повторити `npm run gsc`, `npm run gsc:baseline`, `Request indexing` для 12 `/uk/guides/*` та оновлених сторінок; перевірити apex-консолідацію і sitemap без помилок (зараз 0 errors / 0 warnings).
7. **`npm run indexnow`** — не запускався без деплою; запустити власнику після деплою P0/P1 за наявності ключа/доступу.

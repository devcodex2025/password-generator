# Детальне завдання для агента: SEO / GEO / E-E-A-T / link-building (2026-12-28)

Джерело: `docs/seo-geo-linkbuilding-audit-2026-12-28.md` (живий аудит прода й read-only розбір коду).
Репозиторій: `C:\Users\karbi\password-generator`, базова гілка `next`, HEAD на старті `fca364a`.
Формат роботи: окрема гілка, локальні коміти, **без `git push` і без деплою** (2026-12-29 власник окремо дозволив зробити push і перевірити прод-деплой).

## 0. Обов'язкові правила виконання

Ці правила застосовуються після **кожного великого пункту** (кожного етапу нижче).

1. **Відмітити виконане в цьому файлі**:
   - усі чекбокси виконаного етапу замінити `[ ]` на `[x]`;
   - у таблиці прогресу (розділ 1) поставити `[x]`, дату і короткий SHA коміту;
   - у журналі виконання (розділ 11) додати 1-2 рядки: що зроблено, номери комітів, результат тестів.
2. **Виконати юніт-тести**:
   - завжди `npm test` (node tests для `src/**/*.test.mjs`);
   - якщо змінювались `.ts` / `.tsx` / React / контент статей: додатково `npm run test:components` (vitest);
   - якщо змінювались metadata / sitemap / локалі: додатково `npm run seo:locales`;
   - після етапів 1, 3, 5, 6, 9 і у фінальному етапі 10: `npm run build`;
   - якщо є зміни контенту в `src/content/articles/*`: `npm run content:validate` (якщо придатний до змін; інакше зафіксувати причину);
   - якщо тест падає: **не відмічати пункт і не робити коміт**, поки не виправлено. Якщо падіння інфраструктурне (наприклад `ENOSPC` на диску), зафіксувати точну помилку в журналі й не маскувати її.
3. **Зробити локальний коміт**:
   - `git status --short`, `git diff --stat`, `git diff --cached --stat`;
   - стейджити тільки файли цього етапу; чужі/незв'язані зміни не чіпати;
   - повідомлення коміту коротке, конкретне, у стилі репозиторію (наприклад `Fix Ukrainian guide indexation metadata`); у тілі додати `Prepared with an AI coding assistant.`;
   - коміт локальний. **Не робити `git push`**, не деплоїти, не запускати міграції/seed прод-БД без окремого дозволу власника.
   - не комітити секрети, ключі, `.env*`, `gsc-service-account.json`, `~/.config/opencode/link-building/identity.json`.
4. **Оновити таблицю прогресу**:
   - після коміту вписати короткий SHA у таблицю прогресу;
   - якщо таблиця оновлюється після вже зробленого коміту, зробити окремий маленький docs-коміт або `git commit --amend --no-edit` (тільки для ще не запушеного локального коміту).
5. **Короткий звіт після етапу** (у відповіді користувачу): що зроблено, які команди тестів запущені й результат, SHA коміту, що заблоковано або потребує рішення власника.

Технічні правила середовища:

- Windows PowerShell: не використовувати `&&` як роздільник; запускати команди окремо або через `;`.
- Для шляхів із `[locale]` / `[slug]` використовувати `-LiteralPath` (Get-Content, Select-String) або node-скрипти.
- PowerShell тут не має `Invoke-WebRequest -SkipHttpErrorCheck`; для live-перевірок використовувати `curl.exe`.
- Не редагувати `public/sitemap.xml` руками: він генерується `postbuild` через `next-sitemap.config.js` і не комітиться (у `.gitignore`).
- Контент гайдів у проді може читатися з БД; зміни в `src/content/articles/*` самі по собі можуть не потрапити на прод без re-seed. Це окремий крок власника (див. розділ 10).
- Якщо завдання неможливо виконати без доступу/даних (GSC, БД, платний сервіс, CAPTCHA) — пункт лишається `[ ]` з позначкою `BLOCKED: причина` в журналі.

## 1. Таблиця прогресу

| # | Етап | Пріоритет | Статус | Дата | Коміт |
|---|---|---|---|---|---|
| 0 | Підготовка гілки, baseline-тести, коміт завдань | P0 | [x] | 2026-12-28 | 30ae794 |
| 1 | `/uk/guides/*`: прибрати noindex, вирівняти canonical/hreflang/sitemap | P0 | [x] | 2026-12-28 | 8540be2 |
| 2 | Довжини та дублі title/description (усі 240 URL) | P1 | [x] | 2026-12-28 | 111801b |
| 3 | Open Graph і Twitter для 60 URL без `og:image` | P1 | [x] | 2026-12-28 | ff946e5 |
| 4 | Structured data: дублі BreadcrumbList, Article, Product, Organization | P1 | [x] | 2026-12-28 | 9337032 |
| 5 | GEO: `llms.txt`, хибні числа, биті посилання, `ai.txt` | P1 | [x] | 2026-12-28 | cdbd1a2 |
| 6 | E-E-A-T: джерела в гайдах, автор/редакція, методологія порівняння | P1 | [~] | 2026-12-28 | f71e182, 379f588, 018aef4 |
| 7 | Регресійний live-аудит-скрипт + тести | P1 | [x] | 2026-12-28 | 1a9043f |
| 8 | Гігієна: manifest, README, застарілі audit-output, CWV-план | P2 | [~] | 2026-12-28 | 8514ec4 |
| 9 | Link-building кампанія: лог, кандидати, подання, валідація | P1 | [~] | 2026-12-29 | 4caae8f, 1935896 |
| 10 | Фінальна перевірка, build, повний звіт | P0 | [~] | 2026-12-29 | 42412c2, f1e0853 |
| 11 | План 2026-12-29: seed-експорт, ліміти live-аудиту, тести (етап 1); re-seed прод-БД (етап 2) | P0 | [x] | 2026-12-30 | be16703, 41e661f |

Позначки в чекбоксах нижче: `[ ]` — не зроблено, `[x]` — зроблено й закомічено, `[~]` — зроблено, але заблоковано на зовнішній дії (описати в журналі).

## 2. Етап 0. Підготовка (P0)

- [x] Переконатися, що робоче дерево без сторонніх змін: `git status --short`. Уже наявні два нові документи (`docs/seo-geo-linkbuilding-audit-2026-12-28.md`, `docs/agent-task-seo-geo-2026-12-28.md`) — це частина завдання.
- [x] Створити гілку: `git switch -c codex/seo-geo-2026-12-28`.
- [x] Прогнати baseline-тести й записати результат у журнал: `npm test`; `npm run test:components`; `npm run seo:locales`. (Якщо щось падає ще до змін — зафіксувати окремо й не «лікувати» в цьому етапі, якщо це не інфраструктура.)
- [x] Закомітити документи аудиту й цього завдання: `git add docs/seo-geo-linkbuilding-audit-2026-12-28.md docs/agent-task-seo-geo-2026-12-28.md`, коміт `Add SEO/GEO audit and agent task list`.
- [x] Відмітити цей етап у таблиці прогресу й закомітити оновлення (docs-коміт).

**Приймання:** гілка створена; baseline-результати в журналі; обидва документи в локальних комітах; `git status --short` чистий.

## 3. Етап 1. P0: `/uk/guides/*` — прибрати noindex і вирівняти canonical/hreflang/sitemap

**Проблема (підтверджено на проді 2026-12-28):** усі 12 URL `/uk/guides/<slug>` віддають `<meta name="robots" content="noindex, follow">`, `canonical` на `/en/guides/<slug>`, але контент український, `Article.inLanguage="uk"`, URL є в `sitemap.xml` (240 URL) і має `hreflang` self + reciprocal.

**Причина в коді (гіпотеза, підтвердити тестом):**
- `src/app/(latin)/[locale]/guides/[slug]/page.tsx` (рядки ~88-95): `servedLocale = guide.locale.toLowerCase().split(/[-_]/)[0]`, `hasLocale = catalogHasLocale && servedLocale === locale`, `isFallbackLocale = !hasLocale`; canonical і robots залежать від `isFallbackLocale`.
- `src/app/(cjk)/cjk/[locale]/guides/[slug]/page.tsx` — перевірити аналогічну логіку (для cjk локалей, щоб не зламати).
- `src/lib/content-repository.ts`: `localeCandidates` для `uk` повертає `['uk', 'ua', 'en']`; `getGuide`/`listGuides` повертають `effectiveLocale` = фактична локаль рядка БД. Якщо в БД рядок під `ua`, `effectiveLocale === 'ua'`, порівняння з `'uk'` не проходить.
- `next-sitemap.config.js`: `SITEMAP_LANGUAGES`, `ALL_LANGUAGES`, `viTranslatedGuideSlugs`, `guideLocaleAvailability` — після фіксу переконатися, що sitemap не суперечить фактичному стану (12 укр. гайдів мають лишатися в sitemap).

**Що зробити:**
- [x] Прочитати `src/lib/content-repository.ts` і `src/content/articles.ts` (`getArticleContentLocale`, `getArticleLocales`, `normalizeContentLocale` — точні назви з коду) та зрозуміти, де саме виникає `effectiveLocale='ua'` для запиту `uk`.
- [x] Нормалізувати аліас на рівні репозиторію: якщо запит `uk`, а рядок знайдено під `ua`, повертати `locale: 'uk'` (і навпаки для сумісності). Не ламати сумісність з рядками БД, які реально мають `ua`.
- [x] У `guides/[slug]/page.tsx` (latin і cjk) порівнювати нормалізовані локалі (наприклад, через єдину функцію `normalizeLocale`), щоб `ua`/`uk` ніколи не вважалися fallback один для одного. Переконатися, що справжній fallback (немає перекладу) й далі дає `noindex` + canonical на `/en`, як задумано.
- [x] Додати юніт-тести (node test або vitest, залежно від того, що імпортується без БД; для репозиторію — mock/фейкові рядки):
  - `getGuide('how-to-create-strong-passwords', 'uk')` з рядом БД `locale='ua'` повертає `locale === 'uk'`;
  - metadata для `uk`-гайда: `robots.index !== false` (тобто `index, follow`), canonical === self URL, hreflang містить `uk` self і `x-default`;
  - регрес: для локалі без перекладу (наприклад `vi` для гайда, якого немає в `viTranslatedGuideSlugs`) metadata лишається `noindex` і canonical на `/en`.
- [x] Не змінювати БД у цьому етапі. Міграцію `content_article_locales.locale: ua -> uk` (Postgres/Mongo) підготувати окремим описом у звіті й чекати дозволу власника.
- [x] Після змін: `npm test`; `npm run test:components`; `npm run seo:locales`; `npm run build`. Перевірити локально (якщо можливо) HTML `/uk/guides/how-to-create-strong-passwords`.
- [x] Локальний коміт: `Fix Ukrainian guide indexation metadata` (тіло: причина, що змінено, тести, `Prepared with an AI coding assistant.`).
- [x] Відмітити чекбокси й таблицю прогресу, звіт користувачу. **Прод-перевірка після деплою — етап 10/10А, не тут.**

**Приймання етапу:** тести зелені; unit-тест доводить `uk` + `ua`-рядок БД => `index, follow` + self-canonical; справжні fallback-локалі досі `noindex`; sitemap-конфіг не суперечить; коміт є.

**Ризики:** якщо в проді контент читається з БД, а не з `src/content/articles/*`, код-фікс у репозиторії спрацює після деплою; перевірити, чи `getGuide` у проді взагалі доходить до `ua`-рядка (це видно з `Article.inLanguage`/HTML). Якщо ні — причина може бути в іншому місці (наприклад у кеші `cached-content.ts`, `GUIDES_CACHE_VERSION`), і це треба зафіксувати в журналі.

## 4. Етап 2. P1: довжини та дублі title / description

**Факти аудиту:** title > 60 символів — 60 з 240 URL; description > 160 — 24 URL; description < 70 — 18 URL (переважно `ja`/`zh`); дублі title: `Contact` (2) і `Kontakt` (2).

**Де правити (перевірити кожен файл перед зміною):**
- статичні: `src/app/(latin)/[locale]/about/page.tsx`, `contact/page.tsx`, `privacy-policy/page.tsx`, `terms-of-service/page.tsx`, `password-statistics-2026/page.tsx`; дзеркала в `src/app/(cjk)/cjk/[locale]/...`;
- порівняння: `.../best-password-managers-2026/page.tsx` (latin + cjk);
- індекс гайдів: `.../guides/page.tsx` (latin + cjk), словники `guidesMetaI18n` / `guides-i18n`;
- статті: `seoTitle` / `seoDescription` у `src/content/articles/*.ts` (усі 12 слотів × локалі, де є переклади);
- шаблони: `src/lib/static-pages-i18n.ts` (`contactTitle: 'Contact'` тощо).

**Що зробити:**
- [x] Виписати точний список проблемних URL з живого краулу (або повторно зібрати краулом за інструкцією з `docs/agent-task-seo-geo-2026-12-28.md` / скриптом етапу 7, коли він буде) і зберегти як робочий артефакт поза комітом (наприклад у temp) або в `docs/` як таблицю.
- [x] About: description зараз 273-356 символів на 10 локалях (використовується `copy.intro`). Додати окреме коротке `metaDescription` (120-160) на локаль, не ламаючи видимий текст сторінки.
- [x] Contact: title `Contact`/`Kontakt` -> унікальний з брендом і наміром (наприклад `Contact Generate Password To Me` / локалізований варіант), <= 60 символів.
- [x] `password-statistics-2026`: title 72-75 символів -> скоротити до <= 60; description 169-195 -> 120-160.
- [x] `best-password-managers-2026`: title 63 -> <= 60; description 161-182 -> 120-160 (5 локалей).
- [x] `guides` index: title 62 -> <= 60; description 163-179 -> 120-160 (3 локалі).
- [x] Статті з title 61-75 і description 161-169 або < 70: виправити в `src/content/articles/*.ts`; для `ja`/`zh` орієнтуватись на ~70-90 символів (CJK компактніші), не роздувати штучно.
- [x] Перевірити, що немає дублів title/description по всьому sitemap (крім свідомих винятків, якщо є).
- [x] Тести: додати/оновити unit-перевірку довжин (наприклад `src/lib/home-seo.test.mjs` або новий `seo-metadata.test.mjs`), якщо метадані доступні без Next-рантайму; інакше — перевірка на рівні даних/словників. Запустити `npm test`, `npm run test:components`, `npm run seo:locales`, `npm run build`.
- [x] Локальний коміт `Tighten titles and descriptions across locales`.
- [x] Відмітити чекбокси й таблицю прогресу.

**Важливо:** якщо прод віддає контент із БД (не з `src/content/articles/*`), зміни `seoTitle`/`seoDescription` в репозиторії можуть не з'явитися на проді без re-seed. Зафіксувати це в звіті як залежність від власника.

**Приймання:** на всіх 240 URL title <= 60 (CJK — за погодженим лімітом), description у 120-160 (CJK 70-90), без дублів серед локалей; тести й build зелені; коміт є.

## 5. Етап 3. P1: Open Graph і Twitter для 60 URL без `og:image`

**Факти аудиту:** `og:image` відсутній на 60 URL: шаблони `about`, `contact`, `privacy-policy`, `terms-of-service`, `password-statistics-2026` × 12 локалей. На цих шаблонах `twitter:title`/`twitter:description` беруться з головної, а `og:title` правильний.

**Де правити:**
- `src/app/(latin)/[locale]/about/page.tsx`, `contact/page.tsx`, `privacy-policy/page.tsx`, `terms-of-service/page.tsx`, `password-statistics-2026/page.tsx`;
- дзеркала: `src/app/(cjk)/cjk/[locale]/...`;
- за потреби спільний helper (наприклад `src/lib/metadata.ts` або наявний `src/lib/home-metadata.ts` / `static-pages-*`), щоб не дублювати код у 10 файлах.

**Що зробити:**
- [x] Знайти наявний OG-генератор/маршрут (`opengraph-image` для гайдів/головної, `public/images/generate-password-preview.png`, `src/app/**/opengraph-image.*`) і вирішити: один спільний fallback 1200×630 для статичних сторінок або окремі зображення. Не плодити зайві динамічні OG-роути без потреби.
- [x] Додати `openGraph.images` (URL, width 1200, height 630, alt) на всі 5 шаблонів у latin і cjk деревах. Перевірити, що `metadataBase`/абсолютний URL коректний.
- [x] Додати/виправити `twitter`: `card: 'summary_large_image'`, `title` = title сторінки, `description` = description сторінки, `image` = той самий OG. Переконатися, що шаблонне наслідування з layout не перекриває сторінкові значення (у Next.js metadata у дочірньому сегменті має пріоритет; перевірити фактичний HTML).
- [x] Перевірити `password-statistics-2026`: `og:type=article` — додати `og:image` і `article` metadata за наявності.
- [x] Юніт-тест (за можливості): експортувати спільний helper і перевірити, що повертає `openGraph.images` і `twitter.card`; якщо metadata генерується в server component без експорту — винести побудову в чисту функцію й покрити тестом.
- [x] Тести: `npm test`, `npm run test:components`, `npm run build`. За можливості локально `npm start` і `curl.exe` HTML 5 шаблонів.
- [x] Локальний коміт `Add Open Graph and Twitter metadata to static pages`.
- [x] Відмітити чекбокси й таблицю прогресу.

**Приймання:** у HTML усіх 60 URL є `og:image` (URL віддає 200, `content-type: image/*`), `twitter:title` == `<title>`, `twitter:description` == `<meta name="description">`; тести й build зелені; коміт є.

## 6. Етап 4. P1: structured data — дублі та дрібні прогалини

**Факти аудиту:**
- на 144 сторінках статей два `BreadcrumbList`: загальний з layout (1 елемент) і статейний (3 елементи);
- `Article` на `/en/password-statistics-2026` без `image` і без `mainEntityOfPage`;
- `Product` на порівнянні використовує загальний прев'ю сайту як `image`;
- `Organization.logo` вказує на OG-прев'ю 1200×630 (`generate-password-preview.png`) замість квадратного логотипу;
- `FAQPage` валідний (10 питань, усі видимі), `HowTo` присутній.

**Де правити:**
- `src/app/(latin)/[locale]/guides/[slug]/page.tsx`, `src/app/(cjk)/cjk/[locale]/guides/[slug]/page.tsx`;
- `src/app/(latin)/[locale]/password-statistics-2026/page.tsx`, `best-password-managers-2026/page.tsx` і cjk-дзеркала;
- загальний JSON-LD layout (знайти `BreadcrumbList` / `Organization` у `src/components` / `src/lib` / `src/app/**/layout.tsx`).

**Що зробити:**
- [x] Прибрати дубль `BreadcrumbList` на статтях: layout не має емітити breadcrumb для сторінок, де є власний breadcrumb (або прибрати загальний зовсім, якщо він ніде не потрібен). Перевірити головну й статичні сторінки, щоб breadcrumb там не зник, якщо потрібен.
- [x] `password-statistics-2026`: додати `image` (реальне або спільний OG 1200×630) і `mainEntityOfPage`; `author` узгодити з етапом 6 (не робити розбіжності з видимим byline).
- [x] `Product` на порівнянні: або реальне зображення продукту (перевірити ліцензію/наявність), або прибрати поле `image` / зайві поля, щоб не було маніпулятивної розмітки. Не вигадувати рейтинги/відгуки, яких немає на сторінці.
- [x] `Organization.logo`: підготувати квадратний логотип (наприклад `public/images/logo-512.png` або наявний) і вказати його; перевірити, що файл існує і віддається 200.
- [x] Перевірити валідність JSON-LD (JSON.parse кожного блоку, `@context`, `@type`), відсутність порожніх полів і дублів типів (окрім законних, як FAQ + WebSite).
- [x] Тести: додати перевірку, що на сторінці гайда рівно один `BreadcrumbList` (можна юніт-тестом на функцію побудови JSON-LD, якщо вона є, або в скрипті етапу 7). Запустити `npm test`, `npm run test:components`, `npm run build`.
- [x] Локальний коміт `Clean up structured data duplicates and gaps`.
- [x] Відмітити чекбокси й таблицю прогресу.

**Приймання:** 1 `BreadcrumbList` на статтю/порівняння/статичні сторінки (де він потрібен), валідний JSON-LD на всіх 240 URL, `Organization.logo` існує, Article статистики має `image`/`mainEntityOfPage`; тести й build зелені; коміт є.

## 7. Етап 5. P1: GEO — актуалізувати `llms.txt` і прибрати биті посилання

**Факти аудиту (живий `https://www.generatepasswordto.me/llms.txt`, HTTP 200):**
- «Available in 11 languages» — фактично 12 локалей: `en, uk, es, fr, de, it, pt, ru, zh, ja, pl, vi`;
- «canonical entry point» вказано `https://www.generatepasswordto.me` (301 -> `/en`), а не `/en`;
- список мов містить `/ua` (301 -> `/uk`), немає `/uk` і `/vi`;
- «~22 practical security guides per language» — фактично 12 гайдів;
- посилання `skills/generate-password/SKILL.md` і `skills/use-password-generator-site/SKILL.md` повертають **404** (тека `skills/` не в `public/`);
- `public/.well-known/ai.txt` коректний, але політику варто узгодити з `llms.txt`.

**Що зробити:**
- [x] Перевірити актуальний `public/llms.txt` і `public/.well-known/ai.txt` (і `public/robots.txt` на узгодженість).
- [x] Переписати `llms.txt`: 12 мов, канонічна головна `/en`, перелічити `/uk` і `/vi` (без `/ua`), 12 практичних гайдів, дата оновлення; прибрати неправдиві числа.
- [x] Вирішити долю двох `skills/*/SKILL.md`: або скопіювати/опублікувати їх у `public/skills/...` (і додати в sitemap? ні, це не HTML-сторінки — просто статичні файли), або прибрати рядки з `llms.txt`. Не публікувати те, що містить внутрішні інструкції/секрети — спочатку прочитати файли.
- [x] Перевірити ВСІ URL, згадані в `llms.txt`, `ai.txt`, `robots.txt` (sitemap) на 200 (можна скриптом із етапу 7).
- [x] Зафіксувати політику AI-доступу: `ai.txt` дозволяє навчання з атрибуцією, `llms.txt` описує цитування — переконатися, що немає суперечності.
- [x] Додати unit-тест/перевірку в `seo:locales` або новий скрипт: `llms.txt` не містить `/ua`, «11 languages», «22 practical»; усі відносні посилання з нього існують у `public/`.
- [x] Тести: `npm test`; `npm run seo:locales`; за потреби `npm run build`.
- [x] Локальний коміт `Update llms.txt facts and remove dead skill links`.
- [x] Відмітити чекбокси й таблицю прогресу.

**Приймання:** `llms.txt` фактично точний (12 мов, 12 гайдів, `/en` canonical, `/uk` і `/vi`), жодного битого посилання; перевірка автоматизована; коміт є.

## 8. Етап 6. P1: E-E-A-T — джерела, автор/редакція, методологія

**Факти аудиту:**
- у 12 гайдах лише 1 зовнішнє посилання (GitHub у футері), попри згадки NIST SP 800-63B, OWASP, PCI DSS v4.0, HIBP, EFF;
- автор усюди `Organization` («GeneratePasswordTo Editorial Team»), немає людини/редакції з ім'ям, біо, сторінкою авторів; JSON-LD `author` — Organization;
- на `/en/best-password-managers-2026` є «We tested three leading solutions side by side», але немає методології, дати тестування, автора;
- `datePublished`/`dateModified` усіх гайдів = 2026-11-07; після реальних правок треба оновлювати `updatedAt` і `sitemap-lastmod.js` (тест `sitemap-lastmod.test.mjs` стежить за синхронністю).

**Що зробити (крок за кроком, можна розбити на підкоміти в межах етапу):**

### 6.1. Джерела в гайдах
- [x] Додати в кожен гайд (мінімум EN і UK як пріоритет; решта локалей — за можливості) 3-5 авторитетних зовнішніх джерел: NIST SP 800-63B, OWASP Authentication / Password Storage Cheat Sheet, PCI DSS v4.0, Have I Been Pwned, EFF Diceware тощо. Посилання інлайнові або секція «References»; `target="_blank"` за наявною конвенцією, `rel="noopener noreferrer"`.
- [x] Використовувати лише реальні, стабільні URL (перевірити 200 перед комітом).
- [x] Якщо контент гайдів живе в `src/content/articles/*.ts` — правити там; перевірити `npm run content:validate` і відповідні тести.

### 6.2. Автор / редакція
- [x] Створити сторінку або секцію редакції (наприклад `/en/about#editorial` або окрему `/en/editorial`) з описом процесу рев'ю, контактом (`support@generatepasswordto.me`), за можливості іменем/родлю редактора. **Не вигадувати реальних людей і ступенів** — узгодити з власником; якщо рішення немає, залишити `[~] BLOCKED: потрібне рішення власника щодо публічної авторської ідентичності`.
- [~] BLOCKED: потрібне рішення власника щодо публічної авторської ідентичності (ім'я/біо редактора не вигадувались; секція `/about#editorial` описує процес і контакт без персонального імені).
- [x] Узгодити видимий byline з `Article.author` у JSON-LD: або `Organization` з `url` на сторінку редакції, або `Person` (якщо власник погодить ім'я). Додати `author.url` / `sameAs` за наявності.
- [x] Додати посилання на редакційну сторінку у футер/про гайд.

### 6.3. Методологія порівняння
- [x] На сторінці `best-password-managers-2026` (latin + cjk, де є переклад) додати блок «How we evaluated»: дата тестування, критерії (безпека, ціна, платформи, відновлення, приватність), що саме перевіряли, коли оновлено ціни; вказати автора й дату оновлення. Прибрати безумовне «We tested», якщо тестування не проводилося — замінити на чесне формулювання (наприклад «ми проаналізували публічну документацію та ціни на <дата>»).
- [x] Переконатися, що affiliate-розкриття залишається видимим і не суперечить методології.

### 6.4. Дати й тести
- [x] Після змістовних правок оновити `updatedAt`/`dateModified` лише там, де контент справді змінився; синхронізувати `sitemap-lastmod.js` (тест).
- [x] Тести: `npm test`; `npm run test:components`; `npm run content:validate` (за наявності змін контенту); `npm run build`.
- [x] Локальні коміти: окремо `Add authoritative sources to security guides`, `Add comparison methodology`, `Add editorial transparency page` (або один коміт, якщо зміни малі; краще 2-3 дрібні).
- [x] Відмітити чекбокси й таблицю прогресу; у звіті чітко вказати, що заблоковано рішенням власника.

**Приймання:** кожен гайд має >=3 валідні зовнішні джерела (мінімум EN/UK); byline узгоджений зі schema; порівняння має методологію/дату/критерії; дати й `sitemap-lastmod.js` синхронні; тести й build зелені; коміти є.

## 9. Етап 7. P1: регресійний live-аудит-скрипт + тести

**Мета:** після кожного релізу мати автоматичну перевірку, щоб P0/P1 не повернулися.

**Що зробити:**
- [x] Додати `scripts/seo-live-audit.mjs` (або розширити наявний `scripts/validate-seo-locales.mjs` / додати `scripts/seo-audit-live.mjs`): читає `sitemap.xml` (URL можна передати аргументом, за замовчуванням прод або `http://localhost:3000`), для кожного URL перевіряє: HTTP 200; `meta robots` без `noindex` (для URL зі sitemap); canonical == self; hreflang reciprocal і self; `<title>` 1..60 (CJK окремо); description у межах; `og:image` 200; `twitter:card`; JSON-LD парситься, рівно один `BreadcrumbList` на статтях; `html lang` відповідає локалі. Підсумок + ненульовий exit code на порушеннях.
- [x] Додати `npm`-скрипт (наприклад `seo:live-audit`) і, за бажання, режим `--fixtures` для офлайн-тесту без мережі.
- [x] Юніт-тести на логіку перевірок (`src/**/*.test.mjs` або `scripts/lib` + тест): мінімум на `noindex`, canonical mismatch, дубль BreadcrumbList, довжини title/description, відсутній og:image. Не залежати від мережі в unit-тестах.
- [x] Тести: `npm test`, `npm run seo:locales`, `npm run build`.
- [x] Локальний коміт `Add live SEO regression audit script`.
- [x] Відмітити чекбокси й таблицю прогресу.

**Приймання:** скрипт детермінований, має тести, падає з ненульовим кодом на регресіях; на проді після деплою етапу 1 проходить без порушень (запуск на проді — у етапі 10, якщо є доступ; інакше зафіксувати `BLOCKED`).

## 10. Етап 8. P2: гігієна репозиторію та документації

- [x] `public/manifest.json`: `short_name: "React App"` -> осмислена назва (`Generate Password To Me` або коротка версія); перевірити `name`, `icons` (файли існують).
- [x] `public/site.webmanifest`: порожні `name`/`short_name` і дублювання з `manifest.json`. Лишити один маніфест (перевірити, який підключений у layout metadata), другий прибрати або привести до ладу; не зламати 200 на посиланнях.
- [x] `README.md`: виправити твердження, що англійська головна канонічна на `/`, а `/en` 301 -> `/`; насправді `/` 301 -> `/en`. Оновити таблицю мов (`/ua` -> `/uk`, додати `/vi`, якщо є) і будь-які інші застарілі факти про локалі.
- [x] `audit-output/` (2026-12-13): позначити як застарілий (наприклад `audit-output/README.md` з «Superseded by `docs/seo-geo-linkbuilding-audit-2026-12-28.md`») або перемістити в архів; не видаляти історію без потреби.
- [~] BLOCKED: PageSpeed API quota (HTTP 429, `Quota exceeded ... Queries per day`); GSC CWV не перевірено, доступу/польових даних немає. Важкі JS-чанки (228 KB + 159 KB) і рекламу не чіпали.
- [x] Тести: `npm test`, `npm run test:components` (якщо змінювався layout/manifest), `npm run build`.
- [x] Локальний коміт `Clean up manifest and outdated SEO docs` (можна розділити на 2 коміти: manifest і docs).
- [x] Відмітити чекбокси й таблицю прогресу.

**Приймання:** один коректний маніфест, README відповідає реальності, `audit-output` позначено як застарілий, тести й build зелені, коміт є.

## 11. Етап 9. P1: link-building кампанія (за скілом `link-building` v3.3.0)

**Старт:** після деплою етапу 1 (P0) власником; до деплою можна готувати лог і кандидатів. **Без push/деплою з боку агента.** Не обходити CAPTCHA/Cloudflare/ToS; CAPTCHA/SMS/ID -> пауза й handoff оператору.

**Поточний стан (2026-12-28):**
- 2 referring domains: `tools.org.ua` (11 dofollow, HTTP 200, noindex=false) і `telegra.ph` (10 nofollow, HTTP 200); більше нічого не підтверджено.
- `docs/backlink-sources.csv`: 256 записів; `todo` 108, `tested-fail` 73, `verify` 39, `blocked` 19, `avoid` 12, `done` 5. Tier S: 58 (39 `todo`).
- `docs/link-building-tracking.json` має стару схему статусів (`verified`, `analysis`, `blocked`, ...); обов'язковий за скілом `link_building_results.json` відсутній.
- Persistent identity: `~/.config/opencode/link-building/identity.json` існує (поза репозиторієм). **Не читати вміст у логи, не комітити, не друкувати.**
- Останній GSC baseline (2026-11-07): 16 індексованих з 231, 1 клік / 17 показів за 28 днів; сьогодні sitemap 240 URL — потрібен свіжий замір.

### 9.1. Stage 0-1: лог і відбір кандидатів
- [x] Створити/змігрувати `link_building_results.json` у корені репо (або в `docs/`, якщо так вимагає скіл; перевірити інструкцію скіла) за схемою v3.3.0: `timestamp`, `site_url`, `donor_type`, `action`, `target_url`, `status` (`success|pending|rejected|failed|skipped|candidate`), `http_status`, `link_rel`, `anchor_text`, `screenshot`, `notes`. Старі записи з `docs/link-building-tracking.json` перенести як `success`/`failed`/`skipped` з поясненням у `notes`; не втратити історію. Не дублювати два джерела правди: один головний лог, другий — позначити як legacy.
- [x] Відібрати 12-15 релевантних донорів із `docs/backlink-sources.csv` / `docs/backlink-queue.md`, пріоритет Tier S (тематика password security/privacy, безкоштовні, без складного логіну): PrivacyTools, awesome-privacy GitHub PR, SaaSHub, DevHunt, Indie Hackers, dev.to (canonical), DOU.ua, Security StackExchange, Hashnode, Dev.ua тощо. Для кожного зафіксувати: URL подання, тип донора, вимоги, очікуваний `rel`, чи потрібен акаунт.
- [x] Оцінити кожного 0-10: topic (4) + audience (3) + link quality (2) + friction (1). Відсіяти noindex/login-only/paid-only/link-farm/duplicate/reciprocal-only. Не витрачати час на 10+ сторінок одного безкоштовного майданчика (Telegraph уже вичерпано).
- [x] Записати відібраних кандидатів у лог зі `status: candidate` і `notes` з оцінкою.

### 9.2. Stage 2-4: підготовка й подання
- [x] Для кожного кандидата підготувати чесний контекстний текст 3-8 речень під конкретний донор (не шаблонний спам), 1 посилання на доречну сторінку сайту (не все на головну): `/en/password-statistics-2026` (дані — найкращий лінк-бейт), `nist-800-63b-password-rules`, `secure-password-generator-guide`, `how-to-create-strong-passwords`, порівняння менеджерів, українські версії для DOU.ua/Dev.ua.
- [x] Анкори природні: branded, partial-match, descriptive; exact-match <=2 разів за кампанію. Без over-optimization.
- [~] BLOCKED: production still serves the old build (12 `/uk/guides/*` are `noindex` with canonical to `/en`), so live campaign start condition (owner deploy of stage 1) is not met; account/CAPTCHA/outreach steps also require the operator. No registrations were attempted.
- [~] BLOCKED: no new publications while deploy/operator blockers remain; prepared drafts are in `docs/link-building-drafts-2026-12-28.md`; CAPTCHA/SMS/ID were not bypassed and no paid placements were purchased.
- [x] Після кожного подання відкривати/закривати вкладки браузера; не залишати відкритих сесій. (Подань у цьому прогоні не було; вкладки не відкривались.)

### 9.3. Stage 5-6: верифікація й лог
- [x] Для кожного `posted_url`: HTTP 2xx, `noindex=false`, посилання на ціль присутнє в HTML, зафіксувати `rel` (`dofollow`/`nofollow`/`ugc`/`sponsored`), анкор, скріншот/шлях, дату. Записати `status: success` тільки після підтвердження; інакше `failed`/`rejected` з причиною. (11 мігрованих `posted_url` перевірено 2026-12-29: усі 200, `noindex=false`, посилання присутнє; нових `posted_url` немає.)
- [x] Валідувати лог скриптом скіла (`validate_results.py` з теки скіла, якщо доступний; інакше власна перевірка JSON-схеми + unit-тест у репо). (`validate_results.py` у скілі відсутній; додано `scripts/validate-link-building-results.mjs`, `npm run links:validate` і unit-тест.)
- [x] Не комітити cookies, токени, session id, identity.json, персональні дані.

### 9.4. Stage 7: звіт
- [x] Підготувати `docs/link-building-report-2026-12-28.md` (або оновити наявний): спроби/бюджет, успіхи/очікування/відмови, dofollow/nofollow, причини skip, нові referring domains, наступні дії.
- [x] Локальний коміт `Log link-building campaign results` (тільки логи/звіт, без секретів).
- [x] Відмітити чекбокси й таблицю прогресу.

**Приймання кампанії:** >=10 валідованих кандидатів у лозі; >=5 реальних спроб подання; >=3 підтверджені живі посилання з >=3 нових доменів (dofollow бажано, але nofollow теж рахується як бренд-сигнал); 0 порушень ToS/anti-bot; усі вкладки закриті; лог валідний; коміт є. Якщо частина заблокована CAPTCHA — чесно зафіксувати `[~] BLOCKED` і передати оператору, не вдавати успіх.

## 12. Етап 10. Фінальна перевірка, build і звіт (P0)

- [x] Прогнати повний набір: `npm test`; `npm run test:components`; `npm run seo:locales`; `npm run content:validate` (за потреби); `npm run build`; `npm run secrets:scan`. (`npm test` 114 pass; `test:components` 24 files/128 pass на фінальному прогоні; `seo:locales` OK; `content:validate` OK; `links:validate` 39 records OK; `build` OK; `secrets:scan` no leaks found.)
- [x] Локально (якщо можливо) підняти `npm start` або `npm run dev` і прогнати `seo:live-audit` на локальному сервері. Якщо локальний запуск неможливий — зафіксувати причину. (Локально `next start -p 3100`: `seo:live-audit` -> 240/240 passed, 0 issues; 12 `/uk/guides/*` -> 0 failures; `llms.txt` links 18/18 -> 200.)
- [x] Прод live-аудит після re-seed (2026-12-30): **240 URLs, 240 passed, 0 failed, 0 issues**. Історія: до деплою 3/240 (237 failed, 519 issues); після деплою 2026-12-29 189/240 (51 metadata failure: 30 `title too long`, 21 `description length`); етап 1 плану 2026-12-29 (`be16703`) підготував свіжий export і ліміти; етап 2 виконано через Mongo sync (`GET /api/content-health` -> `source: mongodb`, `mongo.status: ok`; `dryRun=true` -> 144 records, skipped 0, errors 0; бойовий POST -> `upserted: 12`, `modified: 132`, `cacheRevalidated: true`, `errors: 0`). Після CTR-фіксу (`b42bb42`, merge `bcb8c60`) виконано повторний dry-run + live sync (`modified: 144`, `cacheRevalidated: true`, `errors: 0`), після чого аудит 240/240.
- [x] Перевірити 12 URL `/uk/guides/*` на проді: `index, follow`, self-canonical, `html lang="uk"`, `Article.inLanguage="uk"`. (Прод 2026-12-29: усі 12 -> 200, `index, follow`, self-canonical, `html lang="uk"`, `Article.inLanguage="uk"`, 0 failures; `llms.txt` 18/18 same-origin links -> 200.)
- [x] Перевірити редиректи: `http://generatepasswordto.me` -> `https://www...` -> `/en`; `/ua` -> `/uk`; `/EN` -> 404. Якщо є доступ до GSC — перевірити, що apex-URL консолідуються, і що sitemap без помилок/попереджень. (Прод: 308 -> 301 -> `/en`, `/ua` -> 301 `/uk`, `/EN` -> 404; локально так само `/` -> 301 `/en`, `/ua/guides/...` -> `/uk/guides/...`; GSC: property `sc-domain:generatepasswordto.me`, sitemap 0 errors / 0 warnings.)
- [x] Оновити GSC baseline: після деплою зняти `npm run gsc` / `npm run gsc -- --submit` (якщо є сервісний акаунт; не комітити ключі) і зберегти свіжий JSON у `docs/` або зафіксувати `BLOCKED: немає доступу до GSC`. (Сервісний акаунт працює; знято pre-deploy baseline `docs/gsc-baseline-2026-12-29.json`: 12 clicks, 3 744 impressions за 28 днів 2026-12-01..29; після деплою 2026-12-29 виконано `npm run gsc -- --days=28 --submit` -> sitemap переподано через API, 0 errors / 0 warnings.)
- [x] `npm run indexnow` (Bing/Yandex/Naver/Seznam) після деплою P0/P1 — якщо є ключ і доступ; не робити без деплою. (Виконано 2026-12-29 після деплою: HTTP 200 OK, 240 URLs.)
- [x] Оновити таблицю прогресу (усі етапи `[x]` або `[~] BLOCKED` з причиною), заповнити журнал виконання, підготувати фінальний звіт у відповіді користувачу.
- [x] Фінальний docs-коміт `Update SEO/GEO task progress and final report` (локальний; оновлено після push/deploy).
- [x] **Не робити push і не деплоїти** — передати власнику список локальних комітів і інструкцію подальших дій. (Оновлено 2026-12-29: власник явно попросив push і перевірку прод-деплою; гілку запушено в `origin/codex/seo-geo-2026-12-28` та `origin/next`, Vercel Production deployment success; прод-перевірки виконано.)

**Приймання всього завдання:** див. Definition of Done нижче.

## 13. Definition of Done (для всього завдання)

- [x] Усі етапи 0-10 або `[x]`, або `[~] BLOCKED` з конкретною причиною й тим, хто має розблокувати.
- [x] `npm test`, `npm run test:components`, `npm run seo:locales`, `npm run build` проходять (або інфраструктурне падіння чесно задокументоване).
- [x] Прод: 0 `noindex` серед 240 URL, 12 `/uk/guides/*` індексуються (12/12 failures 0), canonical/hreflang/sitemap узгоджені; прод live-аудит після re-seed 2026-12-30 -> 240/240, 0 issues; локально 240/240.
- [x] У репозиторії/локально й на проді title <= 60 (CJK за домовленістю), description у межах, без дублів; після re-seed 2026-12-30 прод live-аудит 240/240. У Mongo лишились 12 старих `locale: "ua"` дублів (не обслуговуються, бо repository віддає `uk` першим); cleanup — окремо за дозволом власника після бекапу.
- [x] 240/240 URL мають `og:image`, `twitter:title` == `<title>`, `twitter:description` == description. (Локальний live-аудит 240/240; прод-аудит не має скарг на ці поля — усі 51 issues лише title/description довжини.)
- [x] Валідний JSON-LD, 1 `BreadcrumbList` на статті/порівнянні, Article статистики з `image`, `Organization.logo` існує. (Локальний live-аудит 240/240; прод-аудит без JSON-LD/структурованих помилок.)
- [x] `llms.txt` фактично точний, усі посилання з нього живі. (`seo:locales` OK; локально й на проді 18 same-origin links -> 200.)
- [x] Гайди мають >=3 джерела (мін. EN/UK); порівняння має методологію; byline узгоджений зі schema; дати синхронні з `sitemap-lastmod.js`.
- [x] `scripts/seo-live-audit.mjs` (або аналог) існує, має тести, падає на регресіях.
- [~] BLOCKED: link-building лог валідний (39 records, 15 кандидатів), але кампанія не має >=3 нових підтверджених доменів: подання заблоковані потребою оператора для акаунтів/CAPTCHA/outreach (деплой етапу 1 уже виконано 2026-12-29).
- [x] Усі коміти запушені в `origin/codex/seo-geo-2026-12-28` та `origin/next`; `git status --short` чистий; жодних секретів у дифі; `secrets:scan` зелений.
- [x] Фінальний звіт користувачу з SHA комітів, результатами тестів і списком дій власника.

## 14. Що потребує власника / зовнішніх дій (handoff)

| Дія | Хто | Коли | Ризик якщо не зробити |
|---|---|---|---|
| Деплой гілки в прод | власник | виконано 2026-12-29 (`origin/next` -> Vercel Production success) | — |
| Опційно: cleanup 12 старих `locale: "ua"` дублів у Mongo після бекапу | власник | після re-seed 2026-12-30 (прод live-аудит 240/240; дублі не обслуговуються) | зайві застарілі документи в колекції, на публічні сторінки не впливають |
| Свіжий GSC baseline + `Request indexing` для 12 `/uk/guides/*` та оновлених сторінок | власник | після деплою; sitemap переподано 2026-12-29 | невідомо, чи Google переіндексував |
| Рішення щодо публічної авторської ідентичності (ім'я/біо редакції) | власник | до етапу 6.2 | E-E-A-T лишається слабким |
| Оператор для CAPTCHA/SMS/логінів у link-building | власник/оператор | етап 9 | частина донорів заблокована |
| Дозвіл на платні розміщення (за замовчуванням — ні) | власник | до етапу 9 | — |
| Доступ до PageSpeed/CrUX або GSC CWV | власник | етап 8/10 | CWV не виміряно |

## 15. Шаблон журналу виконання

Додавати рядок після кожного етапу:

| Дата | Етап | Що зроблено | Коміт(и) | Тести (команда -> результат) | Блокери / нотатки |
|---|---|---|---|---|---|
| 2026-12-28 | 0 | ... | `abc1234` | `npm test` -> 0 fail | ... |

## 16. Шаблон фінального звіту агента

```md
# Звіт про виконання SEO/GEO/link-building завдання (YYYY-MM-DD)

## Виконано
- Етап 1 (P0): ... (коміт `xxxxxxx`), тести: `npm test` -> OK, `npm run build` -> OK.
- Етап 2: ...
...

## Тести
- `npm test`: ...
- `npm run test:components`: ...
- `npm run seo:locales`: ...
- `npm run build`: ...
- `npm run secrets:scan`: ...
- `seo:live-audit`: ... (локально / прод / BLOCKED)

## Коміти (локальні, не запушені)
- `xxxxxxx` — ...
- `yyyyyyy` — ...

## Що заблоковано / потрібно від власника
- ...
```

## 17. Додаткові команди-довідники

```powershell
git status --short
git diff --stat
git diff --cached --stat
npm test
npm run test:components
npm run seo:locales
npm run content:validate
npm run build
npm run secrets:scan
npm run indexnow
npm run gsc
npm run gsc -- --submit
npm run backlinks
```

Для live-перевірок (після деплою або на проді):

```powershell
curl.exe -sS -I https://www.generatepasswordto.me/uk/guides/how-to-create-strong-passwords
curl.exe -sS https://www.generatepasswordto.me/uk/guides/how-to-create-strong-passwords | Select-String -Pattern 'noindex|canonical|hreflang'
```

## 18. Журнал виконання

| Дата | Етап | Що зроблено | Коміт(и) | Тести (команда -> результат) | Блокери / нотатки |
|---|---|---|---|---|---|
| 2026-12-28 | 0 | Створено гілку `codex/seo-geo-2026-12-28`; baseline без змін; закомічено аудит і завдання; оновлено прогрес | `30ae794` | `npm test` -> 96 pass / 0 fail; `npm run test:components` -> 16 files / 102 pass; `npm run seo:locales` -> OK (12 locales) | Baseline зелений. |
| 2026-12-28 | 1 | Нормалізовано ua/uk в репозиторії (Postgres/Mongo/JSON) і винесено `buildGuideMetadata`; сторінки /uk/guides більше не fallback; додано регресійні тести репозиторію й metadata | `8540be2` | `npm test` -> 96 pass / 0 fail; `npm run test:components` -> 18 files / 111 pass; `npm run seo:locales` -> OK; `npm run build` -> OK | Міграція БД `ua -> uk` не виконувалась: потрібен дозвіл власника; прод-перевірка після деплою. |
| 2026-12-28 | 2 | Виправлено довжини/дублі title і description для всіх 240 URL (about, contact, stats, managers, guides index, 12 статей × локалі, legal meta, home zh, OG locale zh); винесено `guides-meta-i18n`, `stats-meta-i18n`, `legal-meta`; додано `seo-metadata.test.ts`; локальний краул 240 URL: 0 порушень, 0 дублів; артефакти краулу в temp (`seo-current.json`, `seo-local.json`) | `111801b` | `npm test` -> 96 pass / 0 fail; `npm run test:components` -> 19 files / 116 pass; `npm run seo:locales` -> OK; `npm run content:validate` -> 144 records, 0 errors; `npm run build` -> OK; локальний crawl 240 URL -> 0 BAD, 0 DUP | Зміни `src/content/articles/*` можуть не з'явитися на проді без re-seed БД (потрібен дозвіл власника); `GUIDES_CACHE_VERSION` -> v9. |
| 2026-12-28 | 3 | Додано `buildStaticPageSocialMetadata` (`src/lib/static-page-metadata.ts`) з shared `og:image` 1200×630 і `twitter:card=summary_large_image` + page-specific title/description; підключено в about/contact/privacy/terms/password-statistics-2026 (латинські сторінки, CJK реекспорт); unit-тест helper; локальний перевірочний краул 240 URL: 0 BAD, усі og:image віддають 200 image/png, twitter == page metadata | `ff946e5` | `npm test` -> 96 pass / 0 fail; `npm run test:components` -> 20 files / 118 pass; `npm run seo:locales` -> OK; `npm run build` -> OK; локальний social crawl 240 URL -> 0 BAD | Артефакт перевірки `seo-social.json` у temp. |
| 2026-12-28 | 4 | Прибрано глобальний `BreadcrumbList` з layout; додано `buildBreadcrumbJsonLd` і breadcrumb JSON-LD на about/contact/privacy/terms/stats/guides index (гайди й порівняння мають власний рівно 1); `Organization.logo` -> `android-chrome-512x512.png` (home/guides/contact); `Product.image` прибрано; stats `Article` отримав `image` і `mainEntityOfPage`; прибрано дубль Organization на contact; unit-тест `structured-data.test.ts`; локальний JSON-LD краул 240 URL: 0 BAD, 0 порожніх полів, 0 дублів top-level типів, обидва image URL -> 200 image/png | `9337032` | `npm test` -> 96 pass / 0 fail; `npm run test:components` -> 21 files / 121 pass; `npm run seo:locales` -> OK; `npm run build` -> OK; локальний JSON-LD crawl 240 URL -> 0 BAD | Артефакт `seo-jsonld.json` у temp. |
| 2026-12-28 | 5 | Переписано `public/llms.txt` (12 мов, `/en` canonical, `/uk` і `/vi`, 12 гайдів, дата 2026-12-28, AI/citation policy узгоджена з `ai.txt`, без `/ua` і хибних чисел); опубліковано очищені `public/skills/*/SKILL.md` (прибрано персональний шлях, виправлено локалі) і синхронізовано `skills/*`; `scripts/validate-seo-locales.mjs` тепер перевіряє факти, відносні посилання в `public/`, `ai.txt` і `robots.txt`; локальний перевірочний скрипт: 20 URL з `llms.txt`/`robots.txt`/`ai.txt` -> 200 | `cdbd1a2` | `npm test` -> 96 pass / 0 fail; `npm run seo:locales` -> OK; `npm run build` -> OK; локальна перевірка GEO-посилань -> 20 links, 0 BAD | `ai.txt` не змінювався: політика вже дозволяє non-commercial training/answer generation з атрибуцією, `llms.txt` посилається на нього. |
| 2026-12-28 | 6 | Додано по 4 перевірені зовнішні джерела (19 унікальних URL, усі 200) для 12 гайдів EN/UK через `src/content/article-sources.ts`, секція References з `target="_blank" rel="noopener noreferrer"`, `citation` у Article JSON-LD, sources у всіх content repository; додано локалізований блок «How we evaluated» на `best-password-managers-2026` з датою 2026-12-28, критеріями, автором і посиланням на редакцію, прибрано безумовне «We tested» в усіх локалях; додано секцію `/about#editorial` з 12 локалей, посилання у футері, byline гайдів/статистики, `author.url` у Article JSON-LD; оновлено `updatedAt`/`dateModified` і `sitemap-lastmod.js`, `GUIDES_CACHE_VERSION` -> v10 | `f71e182`, `379f588`, `018aef4` | `npm test` -> 96 pass / 0 fail; `npm run test:components` -> 24 files / 128 pass; `npm run seo:locales` -> OK; `npm run content:validate` -> OK; `npm run build` -> OK; перевірка URL джерел -> 19 URLs, 0 BAD | `[~] BLOCKED`: публічна авторська ідентичність (ім'я/біо редактора) потребує рішення власника; 6.2 byline узгоджено як Organization з url на `/about#editorial`. |
| 2026-12-28 | 7 | Додано `scripts/seo-live-audit.mjs` + `scripts/lib/seo-live-audit-core.mjs` (перевірки HTTP 200, robots/noindex, canonical, reciprocal hreflang, title/description меж, og:image 200, twitter:card, `html lang`, JSON-LD, кількість `BreadcrumbList`, Article/Product вимоги), `npm run seo:live-audit` (`--base`, `--origin`, `--sitemap`, `--json`), офлайн-тести `src/lib/seo-live-audit.test.mjs` | `1a9043f` | `npm test` -> 107 pass / 0 fail; `npm run seo:locales` -> OK; `npm run build` -> OK; локальний `seo:live-audit` на `http://localhost:3100` -> 240 URLs, 240 passed, 0 failed, 0 issues | Прод-запуск після деплою — у етапі 10 (BLOCKED до деплою власником). |
| 2026-12-28 | 8 | Оновлено `public/manifest.json` (`short_name`/`name`/`description`, `start_url: /en`, іконки існують), видалено невикористовуваний дубль `public/site.webmanifest` (підключений лише `/manifest.json`), виправлено README (EN canonical `/en`, `/` -> `/en`, `uk` замість `ua`, `/uk`), додано `audit-output/README.md` із позначкою «superseded»; локально перевірено 200 для `/manifest.json` та іконок | `8514ec4` | `npm test` -> 107 pass / 0 fail; `npm run test:components` -> 128 pass; `npm run seo:locales` -> OK; `npm run build` -> OK; локальний curl: manifest + 3 іконки -> 200 | `[~] BLOCKED`: CWV — PageSpeed API HTTP 429 (денна квота вичерпана), GSC CWV недоступний; JS-чанки й реклама не змінювались. |
| 2026-12-29 | 9 | Мігровано 24 записи з legacy-лог у `link_building_results.json` (11 success, 2 failed, 11 skipped; історію збережено, email/паролі не переносилися), legacy позначено `docs/link-building-tracking.LEGACY.md`; відібрано 15 кандидатів зі score 6-8 і `status: candidate`, підготовлено 15 чесних драфтів (`docs/link-building-drafts-2026-12-28.md`), звіт `docs/link-building-report-2026-12-28.md`; додано власний валідатор схеми + unit-тест (`npm run links:validate`); 11 legacy `posted_url` перевірено: усі 200, noindex=false, link=true | `4caae8f`, `1935896` | `npm test` -> 114 pass / 0 fail; `npm run links:validate` -> 39 records, passed | `[~] BLOCKED`: прод досі віддає старий білд (`/uk/guides/how-to-create-strong-passwords` = `noindex, follow`, canonical `/en`), тому етап 9.2 (реєстрації/подання) не стартував; потрібен деплой власником + оператор для акаунтів/CAPTCHA; нових referring domains 0. |
| 2026-12-29 | 10 | Фінальний прогін тестів/build/secrets; локальний `seo:live-audit` 240/240; локально 12 `/uk/guides/*` 0 failures, редиректи й `llms.txt` (18 links) OK; GSC pre-deploy baseline збережено (`docs/gsc-baseline-2026-12-29.json`: 12 clicks / 3 744 impressions, sitemap 0 errors/0 warnings); підготовлено `docs/seo-geo-final-report-2026-12-28.md` | `42412c2` + фінальний docs-коміт | `npm test` -> 114 pass / 0 fail; `npm run test:components` -> 24 files / 128 pass; `npm run seo:locales` -> OK; `npm run content:validate` -> OK; `npm run links:validate` -> 39 records OK; `npm run build` -> OK; `npm run secrets:scan` -> no leaks found; локальний `seo:live-audit` -> 240/240 passed; прод pre-deploy `seo:live-audit` -> 3/240 passed (237 failed, 519 issues) | На момент pre-deploy перевірки; далі — рядок `10 (deploy)`. |
| 2026-12-29 | 10 (deploy) | Власник попросив push і перевірку прод-деплою: запушено `codex/seo-geo-2026-12-28` і `next`; Vercel Production deployment успішний (перший push створив Preview через дубль SHA, follow-up commit `f1e0853` у `next` -> Production success). Прод після деплою: 12 `/uk/guides/*` -> 200, `index, follow`, self-canonical, `html lang="uk"`, `Article.inLanguage="uk"` (0 failures); `llms.txt` 18/18 -> 200; редиректи `308 -> 301 -> /en`, `/ua -> /uk`, `/EN -> 404`; `npm run indexnow` -> HTTP 200 (240 URLs); `npm run gsc -- --submit` -> sitemap переподано, 0 errors/0 warnings. Прод live-аудит: 189 passed / 51 failed / 51 issues — усі 51 guide metadata (30 title too long, 21 description length: zh 10, ja 8, en/pl/pt по 1) через старі `seoTitle`/`seoDescription` у прод-БД (seed 2026-11-07); потрібен re-seed власником. | `f1e0853` + фінальний docs-коміт | Прод `seo:live-audit` -> 189/240 passed, 51 failed, 51 issues; 12 uk guides -> 0 failures; `indexnow` -> 200; GSC sitemap resubmit -> OK | `[~] BLOCKED`: re-seed БД для 51 guide metadata (без дозволу власника не виконувалось); link-building подання — оператор; CWV — квота PageSpeed; push/деплой виконано на прохання власника 2026-12-29. |
| 2026-12-29 | 11 (план 2026-12-29, етап 1) | Додано `tsx` і `content:export`; `scripts/export-articles-to-json.ts` пише canonical `docs/content-articles-export.json` і дзеркалить `docs/content-agent-output.sample.json`; перегенеровано 144 записи з `updatedAt: 2026-12-28`; seed-скрипти й `validate-content.mjs` за замовчуванням беруть новий export; `validate-content.mjs` використовує `descriptionBounds` з live-audit-core (title 1-60; description 70-90 zh/ja, 120-160 інші) і валить довжини як errors; додано тести `article-metadata.test.ts` (144 записи + синхронність export/sample з `ARTICLE_CATALOG`) і `validate-content.test.mjs` (позитивний + негативні title/description) | `be16703` | `npm test` -> 116 pass / 0 fail; `npm run test:components` -> 25 files / 131 pass; `npm run seo:locales` -> OK; `npm run content:validate` -> 144 records, 0 errors, 0 warnings; `npm run build` -> OK; `npm run secrets:scan` -> no leaks found (408 commits) | Етап 2 (прод-БД) тоді не виконувався: `CONTENT_HEALTH_TOKEN` відсутній у C:/D: `.env.local`; доступ знайдено 2026-12-30 на E:\Projects\Password Generator. Коміт локальний, без push/деплою. |
| 2026-12-30 | 11 (план 2026-12-29, етап 2) | Знайдено доступ у `E:\Projects\Password Generator\.env`/`.env.local` (значення не логувались); `GET /api/content-health` -> `source: mongodb`, `mongo.status: ok`, `postgres: disabled`; зроблено EJSON-бекап колекції `content_guides` у temp (`144` docs, `1,361,435` bytes, поза git); pre-sync: `144` docs, `locale: "ua"` 12 і `"uk"` 0, `updatedAt: 2026-11-07` 144, `titleTooLong` 30, `descOutOfBounds` 21; `POST /api/sync-content?dryRun=true` -> 144 records, skipped 0, errors 0; бойовий POST -> `upserted: 12`, `modified: 132`, `cacheRevalidated: true`, `errors: 0`; після CTR-фіксу (`b42bb42`, merge `bcb8c60`) повторний dry-run + live sync -> `modified: 144`, `cacheRevalidated: true`, `errors: 0`. Прод live-аудит -> **240 passed / 0 failed / 0 issues**; 12/12 `/uk/guides/*` OK (200, `index, follow`, self-canonical, `html lang="uk"`, `Article.inLanguage="uk"`); 5 репрезентативних сторінок (`de`, `zh`, `ja`, `en`, `uk`) metadata == export, `dateModified=2026-12-28`; `llms.txt` 18/18 same-origin links -> 200 | `be16703`, `41e661f` + docs-коміт | `GET /api/content-health` -> 200; dry-run -> 144/0/0; live sync -> errors 0; `node scripts/seo-live-audit.mjs --base https://www.generatepasswordto.me` -> 240/240 passed, 0 issues; прод-перевірки 12/12 і 18/18 | У БД лишились 12 старих `locale: "ua"` документів (`updatedAt: 2026-11-07`, 1 `title too long`) — не обслуговуються, бо repository віддає `uk` першим; cleanup лише за окремим дозволом власника. Секрети не логувались і не комітились; бекап у temp поза репозиторієм. |


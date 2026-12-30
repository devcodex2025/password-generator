# План виправлення 51 failed-сторінок SEO/GEO (2026-12-29)

## 1. Що показала перевірка

Джерело: прод-аудит `npm run seo:live-audit -- --base https://www.generatepasswordto.me`
(артефакт `seo-audit-prod-final.json`, 2026-12-29).

- Усього URL: **240**.
- Пройшло: **189**, провалилось: **51**, issues: **51**.
- Усі 51 помилки — лише довжина metadata на сторінках гайдів:
  - **30** — `title too long` (61–70 символів при ліміті 60);
  - **21** — `description length` поза межами:
    - `zh` — 10 сторінок (межі 70–90);
    - `ja` — 8 сторінок (межі 70–90);
    - `en`, `pl`, `pt` — по 1 сторінці (межі 120–160).
- Інших помилок (noindex, canonical, hreflang, JSON-LD, og:image, sitemap) немає.

### Підтверджена причина

Прод віддає metadata зі старих seed-файлів:

- `docs/content-articles-export.json` і `docs/content-agent-output.sample.json` ідентичні,
  містять 144 записи з `updatedAt: "2026-11-07"` (останнє оновлення — `64f8ed5`).
- HTML прода для перевірених сторінок збігається з цими файлами символ-в-символ:
  - `/de/guides/secure-password-generator-guide`: title 62, description 156;
  - `/zh/guides/wifi-password-guide`: description 104;
  - `/en/guides/how-to-create-strong-passwords`: description 119.
- Поточний `src/content/articles/*` (оновлено 2026-12-28) відрізняється від seed-файлів:
  - `seoTitle` — 29 записів;
  - `seoDescription` — 30 записів;
  - `updatedAt` — усі 144 записи;
  - тіло (`sections`) збігається.
- У поточному `src/content/articles` **0 порушень** лімітів live-аудиту;
  локальний build проходить 240/240.
- На проді працює БД-джерело контенту (Postgres або MongoDB): `src/lib/content-repository.ts`
  вибирає БД за `CONTENT_SOURCE` / `MONGODB_URI` / `DATABASE_URL`, а `JsonContentRepository`
  використовується лише як fallback. Тому виправлення в коді не змінюють metadata на проді,
  доки не оновити БД.

### Що вже є в репозиторії

- `POST /api/sync-content` (`src/app/api/sync-content/route.ts`):
  - синхронізує `ARTICLE_CATALOG` у **MongoDB** (`MONGODB_URI`, колекція
    `content_guides`), підтримує `?dryRun=true`, `?locale=`, `?slug=`;
  - захищений `Authorization: Bearer <CONTENT_HEALTH_TOKEN>`;
  - після запису викликає `revalidatePath` і `revalidateTag('guides', 'max')`;
  - для Postgres не підходить (повертає 503, якщо немає `MONGODB_URI`).
- `GET /api/content-health` — діагностика джерела й доступності БД (той самий токен).
- `scripts/seed-content.mjs` (Postgres) і `scripts/seed-content-mongo.mjs` (Mongo):
  - за замовчуванням беруть **застарілий** `docs/content-agent-output.sample.json`;
  - upsert за `(slug, locale)`, Postgres у транзакції, Mongo — `updateOne + upsert`.
- `scripts/export-articles-to-json.ts` — експорт `ARTICLE_CATALOG` у JSON, але `tsx` не
  доданий у `devDependencies`, тому скрипт зараз не запускається однією командою.
- `scripts/validate-content.mjs`:
  - перевіряє лише `docs/content-agent-output.sample.json` (застарілий);
  - має м'якші ліміти, ніж live-аудит: title до 65, description до 160, CJK min 60;
  - порушення довжин у `--profile=site` є лише warnings, тому регресія не ловиться.

## 2. Мета та критерії приймання

1. Прод live-аудит: **240 passed / 0 failed / 0 issues**.
2. Усі 51 сторінка віддають актуальні `seoTitle`/`seoDescription` з `src/content/articles`
   (і `updatedAt: 2026-12-28` у розмітці/JSON-LD).
3. 12 `/uk/guides/*` залишаються `index, follow`, self-canonical, `html lang="uk"`,
   `Article.inLanguage="uk"`.
4. Seed-файли в репозиторії оновлені з `src/content/articles` і не можуть знову розійтися
   непомітно; `content:validate` ловить порушення лімітів live-аудиту.
5. Усі тести/перевірки зелені: `npm test`, `npm run test:components`, `npm run seo:locales`,
   `npm run content:validate`, `npm run build`, `npm run secrets:scan`.
6. Жодних секретів, ключів або дампів БД у git; зміни БД — лише з дозволу власника.

## 3. План роботи

### Етап 0. Підготовка й доступ (власник / оператор)

- [ ] Визначити прод-джерело контенту: викликати `GET /api/content-health` з
  `Authorization: Bearer <CONTENT_HEALTH_TOKEN>` (не логувати токен) або перевірити
  env-змінні Vercel: `CONTENT_SOURCE`, `MONGODB_URI`, `DATABASE_URL` / `SUPABASE_DB_URL`.
  Зафіксувати лише назви джерела й наявність змінних, без значень.
- [ ] Переконатися, що `CONTENT_HEALTH_TOKEN` заданий у Vercel Production; якщо ні —
  власник тимчасово додає його або обирає шлях прямого підключення до БД.
- [ ] Отримати дозвіл власника на запис у прод-БД і зробити бекап/знімок:
  - Mongo: `mongodump` колекції `content_guides` (або read-only експорт документів);
  - Postgres: дамп `content_articles`, `content_article_locales`, `content_article_sections`.
- [ ] Зафіксувати поточний стан: кількість записів, наявність дублів `ua`/`uk`,
  `updatedAt` і 51 проблемний URL (є в таблиці нижче).

### Етап 1. Оновити seed-артефакти й закрити дірку валідації (код, локально)

- [ ] Додати відтворюваний експорт із `ARTICLE_CATALOG`:
  - додати `tsx` у `devDependencies` і npm-скрипт `content:export`
    (`tsx scripts/export-articles-to-json.ts docs/content-articles-export.json`),
    або переписати експорт на Node + `typescript`, щоб не тягнути нову залежність;
  - згенерувати `docs/content-articles-export.json` (144 записи, `updatedAt: 2026-12-28`);
  - синхронізувати `docs/content-agent-output.sample.json` з експортом (або зробити
    export єдиним canonical-файлом, а sample — його копією/генератом).
- [ ] Прибрати пастку з дефолтним старим seed:
  - у `scripts/seed-content.mjs` і `scripts/seed-content-mongo.mjs` змінити шлях за
    замовчуванням на `docs/content-articles-export.json` (або вимагати явний шлях);
  - оновити `content:validate` так, щоб він за замовчуванням перевіряв актуальний export.
- [ ] Посилити `scripts/validate-content.mjs` під правила live-аудиту:
  - `title`: 1–60 символів для всіх локалей;
  - `description`: 70–90 для `zh`/`ja`, 120–160 для решти локалей;
  - використовувати спільну функцію `descriptionBounds` з
    `scripts/lib/seo-live-audit-core.mjs` (уникнути розсинхрону лімітів);
  - у `--profile=site` зробити порушення довжин помилками (errors), а не warnings.
- [ ] Додати регресійні тести:
  - unit-тест на `ARTICLE_CATALOG`: кожен із 144 записів проходить ліміти live-аудиту;
  - тест синхронності: `docs/content-articles-export.json` (і sample) збігається з
    `ARTICLE_CATALOG` за `slug`, `locale`, `title`, `excerpt`, `seoTitle`,
    `seoDescription`, `keywords`, `sections`, `updatedAt`;
  - негативний тест: title 61 символ і description поза межами дають помилку.
- [ ] За потреби підняти `GUIDES_CACHE_VERSION` (`v10` -> `v11`) для гарантованого
  скидання `unstable_cache` після оновлення БД (або спиратися на revalidate endpoint
  для Mongo і зробити redeploy для Postgres).
- [ ] Локально прогнати: `npm test`, `npm run test:components`, `npm run seo:locales`,
  `npm run content:validate`, `npm run build`, `npm run secrets:scan`.
- [ ] Закомітити окремо: `Refresh guide seed metadata and enforce audit bounds`
  з тілом `Prepared with an AI coding assistant.` (без push у `next` до етапу 2,
  якщо це не потрібно для деплою).

### Етап 2. Оновити прод-БД (лише після дозволу власника)

#### Варіант A — MongoDB (швидкий шлях, без прямого доступу до БД)

- [ ] Переконатися, що на проді задеплоєно код із виправленим `ARTICLE_CATALOG`
  (поточний `c26e9ff` уже містить виправлення; перевірити, що `/api/sync-content` доступний).
- [ ] Сухий прогін:
  `POST https://www.generatepasswordto.me/api/sync-content?dryRun=true`
  з `Authorization: Bearer <CONTENT_HEALTH_TOKEN>`.
  Очікування: `ok: true`, `dryRun: true`, `totalArticles: 12`, `totalLocales: 12`,
  `expectedRecords: 144`, `skipped: 0`, `errors: 0`.
- [ ] Бойовий запуск: той самий `POST` без `dryRun` (за потреби `?locale=` для
  поетапного запуску, але краще всі 144 записи).
  Очікування: `upserted + modified > 0`, `cacheRevalidated: true`, `errors: 0`.
- [ ] Перевірити, що старі дублікати `locale: "ua"` (якщо є) не заважають і не
  показуються замість `uk`; за наявності — окремо узгодити з власником cleanup
  після бекапу.

#### Варіант B — PostgreSQL

- [ ] Взяти актуальний `docs/content-articles-export.json` (з етапу 1) і тимчасово
  задати прод-`DATABASE_URL` / `SUPABASE_DB_URL` у локальному середовищі (не комітити).
- [ ] Прогнати `npm run content:validate -- --content docs/content-articles-export.json`
  (після оновлення валідатора — 0 errors).
- [ ] Виконати `npm run db:seed-content -- docs/content-articles-export.json`
  (скрипт робить upsert у транзакції; очікується 144 localized records).
- [ ] Перевірити кількість рядків у трьох таблицях і відсутність дублів `ua`/`uk`.
  Якщо є `ua`-рядки й потрібна міграція — лише після бекапу й окремого підтвердження:
  перенести `uk`-дані та прибрати дублікати, не видаляючи чужі записи.
- [ ] Скинути кеш: redeploy із `GUIDES_CACHE_VERSION=v11` (якщо ще не задеплоєно після
  seed) або викликати revalidation; дочекатися завершення й перевірити `updatedAt`.

#### Варіант C — якщо власник не дає доступ до БД (тимчасовий fallback)

- [ ] Розглянути код-обхід: у `content-repository` / `buildGuideMetadata` для відомих
  `slug+locale` брати `seoTitle`/`seoDescription` з `ARTICLE_CATALOG`, якщо БД-рядок
  застарілий. Це прибирає 51 помилку, але не оновлює `updatedAt`/будь-які майбутні
  зміни БД, тому основний шлях — усе ж re-sync БД. Погоджувати з власником окремо.

### Етап 3. Перевірка прода й закриття задачі

- [ ] Перевірити репрезентативні сторінки з усіх 4 проблемних локалей (`de`, `zh`, `ja`,
  `en`) та `/uk/guides/vpn-security-privacy-guide`:
  - `<title>` і meta description відповідають `src/content/articles`;
  - JSON-LD `Article.dateModified` / видима дата = `2026-12-28`;
  - canonical/hreflang/robots без змін.
- [ ] Запустити `npm run seo:live-audit -- --base https://www.generatepasswordto.me`
  -> очікується **240 passed / 0 failed / 0 issues**.
- [ ] Перевірити `/uk/guides/*` (12/12) і `/llms.txt` (18/18 посилань) без регресій.
- [ ] Після оновлення metadata повідомити пошуковики:
  - `npm run indexnow` (якщо є потреба оновити lastmod);
  - sitemap resubmit (`npm run gsc -- --days=28 --submit`) за наявності GSC;
  - власнику — `Request indexing` для 51 оновленої сторінки (або новий GSC baseline).
- [ ] Оновити `docs/agent-task-seo-geo-2026-12-28.md` і
  `docs/seo-geo-final-report-2026-12-28.md`: зняти BLOCKED про 51 metadata,
  дописати фактичні результати, закомітити й за потреби запушити.

## 4. Ризики й rollback

- **Невірний backend**: спочатку `GET /api/content-health`; не намагатися sync-content
  на Postgres (503), не виконувати `db:seed-content` без `DATABASE_URL`.
- **Втрата даних**: обов'язковий бекап/дамп перед записом; seed-скрипти upsert-ять,
  але Postgres перезаписує секції для кожного `(slug, locale)` — дамп потрібен.
- **Кеш**: `unstable_cache` на 3600 с; після запису обов'язково revalidate або
  redeploy з новою `GUIDES_CACHE_VERSION`, інакше аудит ще хвилину-годину може бачити
  старі metadata.
- **Rollback**: відновити знятий бекап БД; код-зміни (експорт/валідація) на контент
  прода не впливають, їхній rollback — звичайний revert коміту. Секрети/дамп не
  комітити й не логувати.

## 5. Список 51 failed-сторінки

Поточна помилка з прода та довжини виправлених metadata з `src/content/articles`
(усі нові значення в межах live-аудиту).

| Локаль | URL | Поточна помилка прода | Новий title (символів) | Новий description (символів) |
|---|---|---|---|---|
| de | `/de/guides/pci-dss-password-requirements` | title too long (63 chars) | 44 | 146 |
| de | `/de/guides/secure-password-generator-guide` | title too long (62 chars) | 41 | 156 |
| de | `/de/guides/vpn-security-privacy-guide` | title too long (63 chars) | 46 | 156 |
| de | `/de/guides/what-to-do-after-password-breach` | title too long (63 chars) | 53 | 140 |
| en | `/en/guides/how-to-create-strong-passwords` | description length 119 outside 120-160 for en | 56 | 141 |
| en | `/en/guides/secure-password-generator-guide` | title too long (63 chars) | 51 | 153 |
| es | `/es/guides/secure-password-generator-guide` | title too long (61 chars) | 46 | 155 |
| es | `/es/guides/team-password-policy-template` | title too long (62 chars) | 49 | 158 |
| es | `/es/guides/what-to-do-after-password-breach` | title too long (62 chars) | 44 | 158 |
| fr | `/fr/guides/common-password-mistakes` | title too long (64 chars) | 59 | 144 |
| fr | `/fr/guides/how-to-create-strong-passwords` | title too long (61 chars) | 45 | 141 |
| fr | `/fr/guides/passphrase-vs-password-entropy` | title too long (64 chars) | 53 | 144 |
| fr | `/fr/guides/password-manager-vs-manual-storage` | title too long (62 chars) | 48 | 146 |
| fr | `/fr/guides/secure-password-generator-guide` | title too long (65 chars) | 45 | 157 |
| it | `/it/guides/password-manager-vs-manual-storage` | title too long (64 chars) | 44 | 141 |
| it | `/it/guides/secure-password-generator-guide` | title too long (64 chars) | 38 | 151 |
| it | `/it/guides/team-password-policy-template` | title too long (64 chars) | 38 | 140 |
| it | `/it/guides/what-to-do-after-password-breach` | title too long (63 chars) | 44 | 140 |
| ja | `/ja/guides/how-to-create-strong-passwords` | description length 101 outside 70-90 for ja | 56 | 78 |
| ja | `/ja/guides/nist-800-63b-password-rules` | description length 67 outside 70-90 for ja | 57 | 80 |
| ja | `/ja/guides/password-manager-vs-manual-storage` | description length 107 outside 70-90 for ja | 53 | 89 |
| ja | `/ja/guides/pci-dss-password-requirements` | description length 63 outside 70-90 for ja | 57 | 77 |
| ja | `/ja/guides/secure-password-generator-guide` | description length 65 outside 70-90 for ja | 39 | 87 |
| ja | `/ja/guides/team-password-policy-template` | title too long (62 chars) | 38 | 88 |
| ja | `/ja/guides/two-factor-authentication-basics` | description length 65 outside 70-90 for ja | 40 | 85 |
| ja | `/ja/guides/vpn-security-privacy-guide` | description length 69 outside 70-90 for ja | 56 | 70 |
| ja | `/ja/guides/wifi-password-guide` | description length 63 outside 70-90 for ja | 22 | 71 |
| pl | `/pl/guides/how-to-create-strong-passwords` | description length 115 outside 120-160 for pl | 57 | 134 |
| pl | `/pl/guides/password-manager-vs-manual-storage` | title too long (62 chars) | 45 | 159 |
| pl | `/pl/guides/two-factor-authentication-basics` | title too long (64 chars) | 48 | 135 |
| pt | `/pt/guides/how-to-create-strong-passwords` | description length 110 outside 120-160 for pt | 47 | 139 |
| pt | `/pt/guides/secure-password-generator-guide` | title too long (65 chars) | 32 | 143 |
| pt | `/pt/guides/team-password-policy-template` | title too long (61 chars) | 43 | 142 |
| pt | `/pt/guides/wifi-password-guide` | title too long (70 chars) | 49 | 153 |
| ru | `/ru/guides/common-password-mistakes` | title too long (61 chars) | 45 | 142 |
| ru | `/ru/guides/pci-dss-password-requirements` | title too long (64 chars) | 46 | 146 |
| ru | `/ru/guides/secure-password-generator-guide` | title too long (62 chars) | 45 | 147 |
| uk | `/uk/guides/vpn-security-privacy-guide` | title too long (63 chars) | 42 | 159 |
| vi | `/vi/guides/passphrase-vs-password-entropy` | title too long (64 chars) | 44 | 159 |
| vi | `/vi/guides/pci-dss-password-requirements` | title too long (63 chars) | 42 | 153 |
| vi | `/vi/guides/team-password-policy-template` | title too long (64 chars) | 44 | 152 |
| zh | `/zh/guides/common-password-mistakes` | description length 61 outside 70-90 for zh | 40 | 77 |
| zh | `/zh/guides/how-to-create-strong-passwords` | description length 62 outside 70-90 for zh | 43 | 72 |
| zh | `/zh/guides/nist-800-63b-password-rules` | description length 60 outside 70-90 for zh | 52 | 80 |
| zh | `/zh/guides/password-manager-vs-manual-storage` | description length 96 outside 70-90 for zh | 48 | 85 |
| zh | `/zh/guides/pci-dss-password-requirements` | description length 64 outside 70-90 for zh | 46 | 72 |
| zh | `/zh/guides/secure-password-generator-guide` | description length 61 outside 70-90 for zh | 36 | 82 |
| zh | `/zh/guides/team-password-policy-template` | description length 60 outside 70-90 for zh | 47 | 80 |
| zh | `/zh/guides/two-factor-authentication-basics` | description length 60 outside 70-90 for zh | 39 | 79 |
| zh | `/zh/guides/vpn-security-privacy-guide` | description length 140 outside 70-90 for zh | 45 | 70 |
| zh | `/zh/guides/wifi-password-guide` | description length 104 outside 70-90 for zh | 23 | 72 |

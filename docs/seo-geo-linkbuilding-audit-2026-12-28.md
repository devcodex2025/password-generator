# SEO/GEO та link-building аудит generatepasswordto.me (2026-12-28)

Об'єкт: `https://www.generatepasswordto.me` (гілка `next`, HEAD `fca364a`).
Формат: живий аудит сайту + read-only розбір репозиторію, без змін коду й деплою.
Скіли: `seo`, `seo-geo`, `eeat-signals`, `link-building` v3.3.0.

## 1. Короткий підсумок

| Напрям | Стан | Головне |
|---|---|---|
| Технічна база | Добре | 301-редиректи, sitemap 240 URL, robots, AI-боти отримують 200, hreflang симетричний, security headers, TTFB p50 ~286 ms |
| Індексація | **P0 зламано** | 12 сторінок `/uk/guides/*` віддають `noindex` і canonical на `/en`, але лежать у sitemap і hreflang |
| On-page metadata | Потребує правок | 60 з 240 URL мають title > 60 символів; 24 описи > 160; 60 URL без `og:image`; на статичних сторінках Twitter-картка береться з головної |
| Structured data | Переважно добре | FAQ/HowTo/WebSite/Organization/Article/Product присутні; на 144 статтях дубль `BreadcrumbList`; Article на статистиці без image |
| GEO / AI | Добре, але є отрута | SSR-контент і FAQ видимі без JS, `llms.txt` і `ai.txt` існують, але `llms.txt` містить хибні числа й два биті посилання |
| E-E-A-T | Середній | About/Contact/розкриття affiliate є; в статтях-гайдах немає джерел (лише GitHub у футері), автор всюди Organization, на порівнянні є "We tested" без методології |
| Link-building | **Слабко** | 2 referring domains: `tools.org.ua` (11 dofollow) і `telegra.ph` (10 nofollow). Черга Tier S: 39 todo. `link_building_results.json` відсутній |
| Швидкість | Не виміряно повністю | PageSpeed API вичерпав денну квоту; TTFB добрий, але JS-чанки 228 KB + 159 KB варто перевірити в GSC CWV |

Попередній `audit-output/` (2026-12-13) описує вже виправлені речі: дубль `/` і `/en`, `/ua` замість `/uk`, статистика лише в 3 локалях. Для поточного стану його використовувати не можна.

## 2. Методика і межі

- Живий краул усіх 240 URL з `https://www.generatepasswordto.me/sitemap.xml`: статус, meta robots, canonical, title, description, H1, JSON-LD, `og:image`, `twitter:card`, TTFB.
- Окремо перевірено: редиректи (`http`, apex, `/`, `/en/`, `/ua`, `/EN`), 404, `robots.txt`, `llms.txt`, `.well-known/ai.txt`, OG-image, асети `/_next/*`, User-Agent AI-ботів (`GPTBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`, `CCBot`, `Bingbot`, `Googlebot`), заголовки відповіді.
- Репозиторій: read-only перегляд metadata, sitemap, structured data, контенту, логів link-building.
- Не перевірено: живий GSC/GA4 (немає виклику в цій сесії), PageSpeed Insights (квота API), мобільний рендер у браузері.
- Причина P0-проблеми з `/uk/guides/*` встановлена за кодом і живою відповіддю; прямого доступу до БД у цій сесії не було.

## 3. Знахідки

### P0-1. 12 українських гайдів закриті від індексації, але присутні в sitemap

Приклад: `https://www.generatepasswordto.me/uk/guides/how-to-create-strong-passwords`

- HTML: `<meta name="robots" content="noindex, follow">`.
- canonical: `https://www.generatepasswordto.me/en/guides/how-to-create-strong-passwords`.
- При цьому контент, H1, `Article.inLanguage="uk"` і `mainEntityOfPage` — українські.
- URL входить у `sitemap.xml` (240 URL), має 13 `hreflang` (12 мов + `x-default`) і взаємні альтернативи.
- Те саме на всіх 12 слотах: `common-password-mistakes`, `how-to-create-strong-passwords`, `nist-800-63b-password-rules`, `passphrase-vs-password-entropy`, `password-manager-vs-manual-storage`, `pci-dss-password-requirements`, `secure-password-generator-guide`, `team-password-policy-template`, `two-factor-authentication-basics`, `vpn-security-privacy-guide`, `what-to-do-after-password-breach`, `wifi-password-guide`.

Причина (код):

- `src/app/(latin)/[locale]/guides/[slug]/page.tsx` рядки ~91-95: `hasLocale = catalogHasLocale && servedLocale === locale`, `isFallbackLocale = !hasLocale`; далі canonical і robots залежать від `isFallbackLocale`.
- `src/lib/content-repository.ts` `getGuide()` / `listGuides()`: для локалі `uk` кандидати йдуть `['uk', 'ua', 'en']`. Якщо в БД рядки досі під ключем `ua` (а це видно з живої відповіді), `effectiveLocale` стає `'ua'`. Порівняння `servedLocale === 'uk'` не проходить, і сторінка вважається fallback.
- Коміт `cc149e9` додав самі аліаси, але не нормалізує `effectiveLocale` назад до канонічного `uk` і не має тесту на metadata/robots.

Що зробити:

1. Нормалізувати аліас у репозиторії: якщо запит `uk`, а рядок знайдено під `ua`, повертати `locale: 'uk'` (або в сторінці порівнювати нормалізовані значення).
2. Опційно міграція даних: `content_article_locales.locale` `ua` -> `uk` (Postgres) / `updateMany` (Mongo), якщо це безпечно для унікального індексу.
3. Додати тест: DB-шлях з аліасом `ua` для `uk` дає `index: true`, self-canonical і присутність у sitemap.
4. Після деплою: `npm run indexnow`, пересабміт sitemap у GSC, перевірка 12 URL.

Приймання: жоден URL із sitemap не має `noindex`; усі 12 `/uk/guides/*` мають `canonical` на себе, `index, follow`; crawl-перевірка 240/240 чиста.

### P1-2. Довжина title/description і дублі

- Title > 60 символів: 60 з 240 URL. Найгірші: `/en/password-statistics-2026` (72), `/de/password-statistics-2026` (75), `/en/best-password-managers-2026` (63), `/en/guides` (62), статті 61-75.
- Description > 160: 24 URL. About: 273-356 символів на 10 локалях; порівняння менеджерів: 161-182 на 5; статистика: 169-195 на 4; індекс гайдів: 163-179 на 3.
- Description < 70: 18 URL (переважно `ja`/`zh`); для CJK це менш критично, але варто дотягнути до 70-90 символів.
- Дублі title: `Contact` (2 локалі), `Kontakt` (2) без бренду й ключа.
- 88 URL мають description > 155 символів, тобто частий ризик обрізки в SERP.

Де правити:

- Статичні сторінки: `src/app/(latin)/[locale]/about|contact|privacy-policy|terms-of-service/page.tsx` і дзеркала в `src/app/(cjk)/cjk/[locale]/...`; для about використати короткий meta-description, а не весь `intro`.
- Порівняння і статистика: відповідні `page.tsx` (`best-password-managers-2026`, `password-statistics-2026`).
- Індекс гайдів: `guides/page.tsx` (словник `guidesMetaI18n`).
- Статті: `seoTitle` / `seoDescription` у `src/content/articles/*.ts`. Якщо прод читає контент із БД, після зміни репозиторію потрібен re-seed (`db:seed-content` / `db:seed-content:mongo`) або окреме оновлення БД.

Приймання: title <= 60 на всіх 240 URL, description 120-160 (для CJK окремий ліміт за символами), без дублів, title статичних сторінок містить бренд.

### P1-3. Open Graph і Twitter на 60 сторінках

- 60 URL без `og:image`: шаблони `about`, `contact`, `privacy-policy`, `terms-of-service`, `password-statistics-2026` на всіх 12 локалях.
- На цих же шаблонах `twitter:title` / `twitter:description` беруться з головної ("Strong Random Password Generator..."), а не зі сторінки; `og:title` при цьому правильний.
- У `about`/`contact` відсутній `openGraph.images`; у `privacy`/`terms` також; у статистики сторінка має `og:type=article`, але без зображення.

Що зробити: додати спільний helper для `openGraph.images` (1200x630) + `twitter` (card, title, description, image) на всі статичні шаблони в обох деревах (`(latin)` і `(cjk)`); для статистики та порівняння перевірити, що `og:title` / `twitter:title` збігаються з title сторінки.

Приймання: 240/240 URL мають `og:image` (200, `image/png` або `image/jpeg`), `twitter:title` == `title`, `twitter:description` == `description`.

### P1-4. GEO: `llms.txt` застарів і має биті посилання

`public/llms.txt` (живий 200):

- "Available in 11 languages" — на сайті 12 локалей (`en, uk, es, fr, de, it, pt, ru, zh, ja, pl, vi`).
- "canonical entry point" вказано `https://www.generatepasswordto.me` (301 -> `/en`), а не `/en`.
- Список мов: `/ua /es ...` — `/ua` тепер 301 на `/uk`, а `/uk` і `/vi` у списку немає.
- "~22 practical security guides per language" — насправді 12 гайдів.
- Два посилання `skills/generate-password/SKILL.md` і `skills/use-password-generator-site/SKILL.md` повертають **404** з сайту (тека `skills/` не в `public/`).

`public/.well-known/ai.txt` коректний, AI-боти отримують 200. `llms.txt` і `ai.txt` варто узгодити між собою (зараз `ai.txt` дозволяє навчання з атрибуцією, `llms.txt` — опис для цитування; це не конфлікт, але зафіксувати політику).

Що зробити: переписати `llms.txt` під фактичний стан (12 мов, `/en` як канонічна головна, `/uk` і `/vi`, 12 гайдів, дата оновлення); або опублікувати файли скілів у `public/skills/...`, або прибрати ці рядки. Додати перевірку всіх URL з `llms.txt` у скрипт аудиту.

### P1-5. Structured data: дублі та дрібні прогалини

- На 144 сторінках статей два `BreadcrumbList`: загальний з layout (1 елемент "Home") і правильний статейний (3 елементи). Залишити один статейний.
- `Article` на `/en/password-statistics-2026` без `image` і без `mainEntityOfPage`; `author` — Organization, тоді як на сторінці видимий "GeneratePasswordTo Editorial Team".
- `Product` на порівнянні використовує як `image` загальний прев'ю сайту, а не зображення NordPass; для rich results це слабко. Або дати реальне зображення, або лишити мінімальний валідний Product без образливих полів.
- `Organization.logo` вказує на `generate-password-preview.png` (OG-прев'ю 1200x630), а не на квадратний логотип; краще віддати окремий logo файл.
- FAQPage валідний, 10 питань, усі видимі в HTML (перевірено). HowTo не дає rich results Google з 2023 року, але не шкодить.

### P1-6. E-E-A-T і GEO-контент

Сильні сторони: About з описом проєкту й email, Contact з формою, Privacy/Terms, affiliate-розкриття на порівнянні ("This is an affiliate link..."), відкритий GitHub, зовнішні джерела на головній і сторінці статистики (NIST, OWASP, EFF, HIBP), видимі дати оновлення.

Прогалини:

- В 12 статтях-гайдах лише 1 зовнішнє посилання (GitHub у футері). Немає посилань на NIST SP 800-63B, OWASP, PCI DSS, HIBP, EFF попри згадки цих стандартів у тексті. Для E-E-A-T і GEO (метод "Cite Sources" дає ~+40% видимості за дослідженням Princeton GEO) це головна втрата.
- Автор скрізь `Organization` ("GeneratePasswordTo Editorial Team"); немає людини/редакції з ім'ям, біо, сторінкою авторів. Для YMYL-подібної теми (безпека) це знижує довіру.
- На `/en/best-password-managers-2026`: "We tested three leading solutions side by side", але немає методології, дати тестування, критеріїв, автора. Це водночас E-E-A-T і репутаційний ризик для affiliate-сторінки.
- Дати `dateModified` усіх гайдів = `2026-11-07`; якщо контент не змінювався, це нормально, але після реальних правок треба оновлювати і `updatedAt`, і `sitemap-lastmod.js` (тест стежить за синхронністю).

Що зробити:

1. Додати в кожен гайд 3-5 inline-посилань/секцію "References" на першоджерела (NIST SP 800-63B, OWASP Authentication/Password Storage Cheat Sheet, PCI DSS v4.0, HIBP, EFF Diceware). Лінки на зовнішні джерела з `rel="noopener noreferrer"`.
2. Створити сторінку редакції/автора (`/en/about#editorial` або окрему), з біо, процесом рев'ю, контактом; додати `author.url` / `sameAs` в `Article`, узгодити видимий byline і schema.
3. На порівнянні додати блок "How we evaluated" (дата, критерії, що саме перевіряли, оновлення цін), вказати автора й дату оновлення.
4. На сторінці статистики додати `image` в Article, `mainEntityOfPage`, оновити `dateModified` за потреби.

### P2-7. Дрібниці й гігієна

- `public/manifest.json`: `short_name: "React App"`, `name: "GeneratePasswordToMe"`. Плюс поруч лежить `public/site.webmanifest` з порожніми `name`/`short_name`, який теж віддається 200. Лишити один маніфест і виправити назви.
- `README.md` досі твердить, що англійська головна канонічна на `/`, а `/en` 301 -> `/`. Насправді `/` 301 -> `/en`; посилання в таблиці мов ведуть на `/ua`, який теж 301. Оновити документацію.
- `audit-output/` (2026-12-13) містить застарілі висновки; додати позначку "superseded by 2026-12-28" або перемістити в архів, щоб агенти не брали їх за поточний стан.
- `public/index.html` уже 404 (добре, старе CRA-сміття прибрано).

## 4. Link-building аудит

### Поточний стан

- Referring domains: **2**.
  - `tools.org.ua`: сторінка-огляд, 11 dofollow-посилань, `noindex=false`, HTTP 200 (перевірено повторно 2026-12-28).
  - `telegra.ph`: 10 сторінок, `nofollow`, HTTP 200 (перевірено повторно 2026-12-28). Це бренд-сигнали, не ranking-важіль; 10 сторінок на одному безкоштовному майданчику не варто масштабувати.
- `docs/backlink-sources.csv`: 256 записів. Статуси: `todo` 108, `tested-fail` 73, `verify` 39, `blocked` 19, `avoid` 12, `done` 5. Tier S: 58 (39 `todo`, 13 `tested-fail`, 4 `blocked`, 1 `verify`, 1 `done`).
- Кампанія зупинилася на 2026-11-02; за ~2 місяці нових розміщень немає.
- Останній збережений GSC baseline (2026-11-07): 16 індексованих з 231, 1 клік / 17 показів за 28 днів; crawl demand малий, 89 URL Google не знав. На 2026-12-28 sitemap уже 240 URL, тому метрика потребує свіжого GSC-заміру.
- `link_building_results.json` (обов'язковий лог за скілом v3.3.0) відсутній. Є `docs/link-building-tracking.json` зі старою схемою (`status: verified|analysis|blocked|...`), не повністю сумісною зі схемою скіла (`success|pending|rejected|failed|skipped|candidate`; поля `donor_type`, `target_url`, `http_status`, `link_rel`). Потрібна міграція/ведучий лог, а не два паралельні джерела правди.
- Persistent identity: `~/.config/opencode/link-building/identity.json` існує (поза репозиторієм, ок). Не логувати й не комітити його вміст.
- Search-engine трек (IndexNow key file, GSC/Bing) — не є беклінками; після P0-фіксу потрібен повторний сабміт.

### Чому це блокер

Off-page авторитет — головний обмежувач зростання індексації. 12 noindex-гайдів і слабкий профіль посилань знижують і crawl demand, і довіру до нового домену. Пріоритет номер один після P0: 10-15 релевантних referring domains за 2 місяці, з них мінімум 3 dofollow з тематичних сторінок.

### Ризики, яких не робимо

- Масові реєстрації на 100+ директоріях, PBN, link exchange, куплені посилання без розкриття, comment spam.
- Обхід CAPTCHA/Cloudflare/ToS. CAPTCHA, SMS, ID-перевірка — handoff оператору.
- Повтор 10+ сторінок на одному безкоштовному майданчику.
- Повторні сабміти тих самих URL у GSC без змін на сторінці.

## 5. Нове завдання (work order)

Пріоритет: спочатку P0 і P1 (індексація/метадані/GEO), паралельно можна готувати link-building кампанію, але публікації — після деплою P0.

### Етап A. P0: виправити українські гайди (1-2 дні)

- [ ] Нормалізувати `ua` -> `uk` у `src/lib/content-repository.ts` (`getGuide` / `listGuides`) або в `guides/[slug]/page.tsx` (latin + cjk) для `servedLocale`.
- [ ] Додати тест на alias-кейс: `getGuide(slug, 'uk').locale === 'uk'` і metadata `robots.index === true`, canonical self.
- [ ] Перевірити, чи потрібна міграція БД (`content_article_locales.locale`), і узгодити її з власником.
- [ ] Після деплою: прогнати live-краул 240 URL, `npm run indexnow`, пересабміт sitemap у GSC, запросити індексацію 12 URL `/uk/guides/*`.
- [ ] Приймання: 240/240 URL — 200, `index, follow`, self-canonical; 0 `noindex` у sitemap; `hreflang` симетричний.

### Етап B. P1: метадані, OG/Twitter, structured data (2-4 дні)

- [ ] Винести довжини title/description у перевірку й виправити 60/24 проблемні шаблони (статичні сторінки, порівняння, статистика, індекс гайдів, `seoTitle`/`seoDescription` статей).
- [ ] Для статей синхронізувати зміни з БД (re-seed або міграція), інакше прод не побачить правок.
- [ ] Додати `openGraph.images` і `twitter` на `about`, `contact`, `privacy-policy`, `terms-of-service`, `password-statistics-2026` в обох деревах маршрутів.
- [ ] Прибрати дубль `BreadcrumbList` на статтях; додати `image`/`mainEntityOfPage` в Article статистики; прибрати загальний прев'ю з `Product.image`.
- [ ] Додати `scripts/seo-live-audit.mjs` (або розширити `validate-seo-locales.mjs`): краул sitemap, перевірка status/robots/canonical/hreflang/title/desc/og/twitter/JSON-LD, ненульовий exit code на регресіях.
- [ ] Приймання: скрипт зелений на проді; 240/240 без порушень.

### Етап C. P1: GEO та контент (3-5 днів)

- [ ] Переписати `public/llms.txt`: 12 мов, `/en` канонічна головна, `/uk` і `/vi`, 12 гайдів, дата оновлення.
- [ ] Прибрати або опублікувати `skills/*/SKILL.md` у `public/skills/...`; перевірити всі посилання `llms.txt` на 200.
- [ ] Додати 3-5 авторитетних джерел у кожен гайд (усі 12 локалей або хоча б EN/UK як пріоритет), з `rel="noopener noreferrer"`.
- [ ] Додати сторінку/секцію редакції з біо й процесом рев'ю; узгодити `Article.author` з видимим автором.
- [ ] На порівнянні додати методологію тестування, дату й критерії; на статистиці оновити Article schema.
- [ ] Приймання: кожен гайд має >=3 зовнішні джерела; `llms.txt` не має битих URL; byline == schema; дати `updatedAt` і `sitemap-lastmod.js` синхронні після змін.

### Етап D. P1/P2: дрібниці (1 день)

- [ ] Виправити `manifest.json` (`short_name`) і прибрати дублювання з `site.webmanifest`.
- [ ] Оновити `README.md` (канонічна головна `/en`, `/ua` -> `/uk`) і позначити `audit-output/` як застарілий.
- [ ] Заміряти CWV через GSC/PSI, коли буде квота; важкі MUI-компоненти/рекламу ліниво вантажити лише за наявності проблем у полі.

### Етап E. Link-building кампанія (паралельно, 2-4 тижні)

Старт: після деплою етапу A.

- [ ] Stage 0: створити/змігрувати `link_building_results.json` (append-only; схема скіла v3.3.0), підтвердити `target_url`, `niche=password security/privacy`, `max_attempts` 10-15, `min_relevance` 6. Identity не комітити.
- [ ] Stage 1: відфільтрувати `directory-catalog` і `backlink-queue` до 12-15 релевантних донорів: спочатку безкоштовні/без-login/тематичні (PrivacyTools, awesome-privacy PR, SaaSHub, DevHunt, Indie Hackers, dev.to з canonical, DOU.ua, Security StackExchange); для кожного зафіксувати URL подання, тип, вимоги, очікуваний rel.
- [ ] Stage 2: оцінити 0-10 (topic 4, audience 3, link quality 2, friction 1), відсіяти noindex/login/paid-only/link-farm/duplicate.
- [ ] Stage 3-4: реєстрація через persistent inbox; контент 3-8 речень під контекст донора, 1 посилання, анкори природні (branded/partial/descriptive, exact-match <=2 рази за кампанію). CAPTCHA/SMS/ID -> пауза й handoff оператору, без обходу.
- [ ] Stage 5-6: перевірити `posted_url` (HTTP 2xx, `noindex=false`, посилання присутнє, зафіксувати `rel`), одразу записати в `link_building_results.json` із `timestamp`, `site_url`, `donor_type`, `action`, `target_url`, `status`, `http_status`, `link_rel`, `anchor_text`, `screenshot`, `notes`; закривати вкладки. Лог валідувати `validate_results.py`.
- [ ] Пріоритетні цілі для посилань: `/en/password-statistics-2026` (дані, найкращий лінк-бейт), ключові гайди (`nist-800-63b-password-rules`, `secure-password-generator-guide`, `how-to-create-strong-passwords`), порівняння менеджерів. Не всі посилання на головну.
- [ ] Stage 7: звіт — спроби/бюджет, успіхи/очікування/відмови, dofollow/nofollow, причини skip, наступні дії.
- [ ] Приймання кампанії: >=10 валідованих кандидатів у лозі, >=5 реальних спроб подання, >=3 підтверджені живі посилання з >=3 нових доменів, 0 порушень ToS/anti-bot, усі вкладки закриті.

### Етап F. Вимірювання (після релізу)

- [ ] Зняти новий GSC baseline після деплою (індексація, clicks/impressions, Links) і зберегти в `docs/`.
- [ ] Через 7 днів: перевірити індексацію 12 `/uk/guides/*`, sitemap errors/warnings, IndexNow статус.
- [ ] Через 14-28 днів: перевірити зростання indexed URL, появу нових referring domains, позиції по кластерах.
- [ ] Оновити цей документ або закрити пункти з датою й посиланням на коміт/PR.

### Definition of Done для всього завдання

- [ ] `npm test`, `npm run test:components`, `npm run build` проходять.
- [ ] Live-краул 240 URL: 200, `index, follow`, self-canonical, hreflang reciprocal, title <= 60, description у межах, `og:image`+Twitter на всіх, валідний JSON-LD, один BreadcrumbList.
- [ ] `llms.txt` / `ai.txt` фактично точні, всі посилання живі.
- [ ] Гайди мають джерела; порівняння має методологію; автор/редакція прозорі.
- [ ] Link-building лог валідний, кампанія має мінімум 3 нових підтверджених доменів.
- [ ] Оновлені GSC baseline і звіт із доказами.

### Потрібно від власника / зовнішні дії

- Деплой у прод і (за потреби) дозвіл на re-seed/міграцію БД.
- Доступ до GSC для свіжого baseline і ручного `Request indexing` після змін.
- Рішення щодо авторської ідентичності (ім'я/біо редакції або публічна команда).
- Оператор для CAPTCHA/реєстрацій у link-building (скіл не обходить anti-bot).
- Дозвіл на будь-які платні розміщення (за замовчуванням — ні).

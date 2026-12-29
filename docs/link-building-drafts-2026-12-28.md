# Prepared link-building drafts (2026-12-28)

Status: prepared only, **not published** while production still serves the old build and while account/CAPTCHA steps need an operator. Each draft contains one contextual link and uses a natural anchor. Facts come from public documentation on the site; no hands-on lab testing is claimed.

## S02 – PrivacyTools editorial suggestion

PrivacyTools covers privacy-respecting tools that work without sending sensitive data to a server. GeneratePasswordTo is a free browser-only password and passphrase generator with a strength check and a k-anonymity breach check that never sends the full password. Its [secure password generator guide](https://www.generatepasswordto.me/en/guides/secure-password-generator-guide) explains the local generation flow and the limits of browser-based entropy. It may fit the password generator section if the editors find it useful. I am associated with the site and am happy to provide any additional details for review.

## S03 – awesome-privacy pull request

This pull request adds one entry for GeneratePasswordTo under the password managers/generators section. It is a free, open web tool that generates passwords and passphrases locally in the browser and explains its approach in the [secure password generator guide](https://www.generatepasswordto.me/en/guides/secure-password-generator-guide). The listing follows the existing table format and alphabetical placement. No account is required to use the generator.

## S06 – SaaSHub product listing

GeneratePasswordTo is a free browser-based password and passphrase generator. Passwords are created locally with the Web Crypto API, and the site includes a strength estimate plus a k-anonymity breach check that never sends the full password. The product page would link to [Generate Password To Me](https://www.generatepasswordto.me/en), where the tool and its NIST 800-63B-based guidance are available without signup. The listing can use the free tier; no paid placement is requested.

## S16 – DevHunt launch

GeneratePasswordTo is a small privacy-first tool for generating strong passwords and passphrases entirely in the browser. It combines configurable length and character sets with a local strength estimate and an optional Have I Been Pwned range check. The [home page](https://www.generatepasswordto.me/en) documents the flow and links to security guides with primary sources. It is free to use and has no account system or server-side password storage. I would appreciate feedback from the DevHunt community on the generator and its accessibility.

## S21 – Indie Hackers Show IH

I built GeneratePasswordTo as a free browser-only password generator, partly because most “password strength” advice is hard to verify. The tool creates passwords and passphrases locally, then shows a zxcvbn strength estimate and checks breach exposure using HIBP k-anonymity. I also published a [password cracking statistics page](https://www.generatepasswordto.me/en/password-statistics-2026) that separates documented assumptions from estimates. The build is a Next.js app with 12 locales and no password server. I would like feedback on the dataset and on which security trade-offs are worth documenting next.

## S22 – Show HN

Show HN: Generate Password To Me – a browser-only password and passphrase generator. It uses Web Crypto randomness locally, estimates strength with zxcvbn, and supports an optional HIBP k-anonymity check without sending the full password. I also wrote a [guide to the security properties](https://www.generatepasswordto.me/en/guides/secure-password-generator-guide) that lists its sources, including NIST SP 800-63B and OWASP. The app is free, works without an account, and includes 12 languages. Feedback on the security model and UX is welcome.

## S23 – dev.to article

Most password advice stops at “use a long password”, but the practical questions are where randomness comes from and what happens when a password leaks. In this article I walk through the browser APIs behind a local password generator, why `crypto.getRandomValues` matters, and how a k-anonymity breach check avoids sending the full password. The [step-by-step guide to creating strong passwords](https://www.generatepasswordto.me/en/guides/how-to-create-strong-passwords) covers the same material with sources from NIST and OWASP. This post is an original write-up for dev.to, with the canonical URL pointing to the guide. Feedback and corrections are welcome in the comments.

## S24 – Hashnode article

NIST SP 800-63B shifted password guidance away from forced composition rules toward length, blocklists, and throttling. This article explains what those rules actually say, where they stop applying, and how they affect a browser-based generator. The [NIST 800-63B password rules guide](https://www.generatepasswordto.me/en/guides/nist-800-63b-password-rules) includes links to the primary NIST and OWASP documents for readers who want the source text. Canonical URL is set to the guide. Corrections with citations are welcome.

## S27 – DOU.ua technical post

Багато українських сервісів досі вимагають складні паролі зі зміною кожні 90 днів, хоча NIST SP 800-63B радить інший підхід: довжину, перевірку проти зламаних паролів і обмеження спроб входу. У цьому матеріалі я розбираю, як це працює на практиці та як згенерувати пароль локально в браузері, не надсилаючи його на сервер. Покрокову інструкцію з джерелами я опублікував у [гайді про створення надійних паролів](https://www.generatepasswordto.me/uk/guides/how-to-create-strong-passwords). Буду вдячний за технічні зауваження від спільноти DOU.

## S28 – Dev.ua op-ed pitch

Тема для колонки: чому генератор паролів не повинен бачити пароль користувача. Можу підготувати матеріал про локальне генерування паролів у браузері, роль `crypto.getRandomValues`, перевірку зламаних паролів за k-анонімністю та типові помилки в корпоративних парольних політиках. Як фактичну основу можу надати [статистику паролів за 2026 рік](https://www.generatepasswordto.me/uk/password-statistics-2026) з поясненням методології та джерел. Матеріал не міститиме реклами платних сервісів. Я представляю сайт GeneratePasswordTo і готовий узгодити обсяг та формат із редакцією.

## S29 – AIN.ua op-ed pitch

Пропоную матеріал для AIN.ua про те, як перевіряти поради щодо паролів і не довіряти неперевіреним правилам. У тексті можна пояснити, що вимагає NIST SP 800-63B, чому зміна пароля кожні 90 днів часто шкодить, і як працює [безпечний генератор паролів](https://www.generatepasswordto.me/uk/guides/secure-password-generator-guide) у браузері. Стаття спиратиметься на публічні джерела й не міститиме платних згадок. Я представляю GeneratePasswordTo і можу підготувати текст під формат редакції.

## S30 – Speka.media op-ed pitch

Чи доречна для Speka.media колонка про вибір між менеджером паролів і ручним зберіганням? У ній можна чесно розібрати загрози, компроміси та питання відновлення доступу, спираючись на публічні рекомендації NIST, OWASP і документацію постачальників. Деталі порівняння я зібрав у [матеріалі про менеджер паролів і ручне зберігання](https://www.generatepasswordto.me/uk/guides/password-manager-vs-manual-storage). Я представляю GeneratePasswordTo і готовий адаптувати текст під редакційні вимоги.

## S37 – Security StackExchange answer

For questions about estimating password cracking time, this dataset separates offline and online guesses and documents its assumptions: [password cracking time estimates](https://www.generatepasswordto.me/en/password-statistics-2026). It is useful mainly as a sanity check on orders of magnitude, not as a prediction for a specific attacker or hash configuration. The page also explains why the choice of hash and the attack model matter more than a single “seconds to crack” number. Disclosure: I work on GeneratePasswordTo, where the dataset is published.

## S31 – r/passwords answer

The difference usually comes down to entropy per character versus memorability. A long passphrase can have plenty of entropy without being hard to remember, while a short complex password can look strong and still be expensive to remember and easy to misplace. This [passphrase vs password entropy explainer](https://www.generatepasswordto.me/en/guides/passphrase-vs-password-entropy) walks through the math with examples. If the thread is about a specific account, also consider the service’s length limits and whether it supports passkeys or a password manager. Disclosure: I work on the linked site, so treat this as a resource rather than a sales pitch.

## S32 – r/privacy answer

For privacy-focused threads about password generators, the key question is where the secret is generated and whether it leaves the device. A [local-only password generator guide](https://www.generatepasswordto.me/en/guides/secure-password-generator-guide) explains the browser APIs involved and how to verify that generation happens client-side. The page also notes that an optional breach check uses k-anonymity so the full password is not sent. Whether that fits a particular threat model depends on the browser and extensions in use, so it is worth checking those too. Disclosure: I contribute to the linked project.

# Нотатки до звіту

## Фаза 1 — безпека бекенду

### Примусове призначення власника при створенні пісні
- **Проблема:** REST create не призначав owner, тому нові пісні могли залишатися без власника або приймати owner з клієнтського запиту.
- **Файл:** `chordbook-backend/src/api/song/controllers/song.js`
- **До:**
  ```js
  // create не перевизначався; викликався core controller Strapi
  ```
- **Після:**
  ```js
  data: { ...data, owner: user.id }
  ```
  `create` також відхиляє анонімний запит.
- **Як перевірити:** виконати POST із JWT користувача A та навмисним `owner` користувача B; GET створеної пісні має показати owner A. POST без JWT має бути заборонений політикою Strapi.
- **Скріншот:** запит/відповідь POST і сторінка пісні з правильним owner (без JWT/секретів).

### Захист власника при оновленні; пісні без owner
- **Проблема:** update міг прийняти зміну owner; перевірка `user.role?.type !== 'admin'` не є реальним admin-доступом, бо в users-permissions цього проєкту роль `admin` не налаштована.
- **Файл:** `chordbook-backend/src/api/song/controllers/song.js`, `chordbook-backend/src/api/song/policies/is-owner.js`
- **До:**
  ```js
  if (song.owner && song.owner.id !== user.id && user.role?.type !== 'admin') {
    return ctx.forbidden('You are not the owner');
  }
  ```
- **Після:**
  ```js
  const { owner, ...safeData } = data;
  // ...
  if (!song.owner) return ctx.forbidden(...);
  if (song.owner.id !== user.id) return ctx.forbidden(...);
  ```
  Власник може змінювати лише свою пісню; без owner API повертає 403 усім users-permissions користувачам. Це навмисна заборона за замовчуванням: Strapi admin користувачі не є users-permissions API-користувачами.
- **Як перевірити:** спробувати змінити owner у PUT; спробувати PUT/DELETE чужої пісні та пісні без owner — мають бути 403.
- **Скріншот:** відповіді 403 для чужої/безвласної пісні та незмінене поле owner.

### Безпечне призначення owner для наявних пісень
- **Проблема:** наявні пісні без owner не можна безпечно редагувати/видаляти після ввімкнення fail-closed policy.
- **Файл:** `chordbook-backend/scripts/backfill-owner.js`
- **До:** файл відсутній.
- **Після:**
  ```js
  filters: { owner: { id: { $null: true } } }
  // оновлення виконується тільки для знайдених записів без owner
  ```
  Скрипт вимагає наявний ID users-permissions користувача й не запускався.
- **Як перевірити:** після резервної копії БД запустити `node ./scripts/backfill-owner.js <user-id>` з каталогу бекенду; порівняти кількість пісень без owner до/після.
- **Скріншот:** термінал із кількістю оновлених записів; не показувати секрети.

### CORS через середовище
- **Проблема:** CORS дозволяв лише `http://localhost:3000`.
- **Файл:** `chordbook-backend/config/middlewares.js`, `chordbook-backend/.env.example`
- **До:** `origin: ['http://localhost:3000']`
- **Після:** `(process.env.CORS_ORIGIN || 'http://localhost:3000').split(',')` з обрізанням пробілів і fallback для порожнього списку.
- **Як перевірити:** задати локально `CORS_ORIGIN=http://localhost:3000,https://example.test`, перезапустити Strapi і перевірити `Access-Control-Allow-Origin` для обох origin.
- **Скріншот:** відповідні CORS заголовки у Network/терміналі.

### Узгодження строку JWT та cookie
- **Проблема:** строк дії JWT не був заданий явно.
- **Файл:** `chordbook-backend/config/plugins.js`
- **До:** `module.exports = () => ({});`
- **Після:** `users-permissions.config.jwt.expiresIn = '7d'`, як і `maxAge` cookie у фронтенд Route Handler.
- **Як перевірити:** увійти звичайним логіном; перевірити, що cookie встановлена з max-age 7 днів, а наступні авторизовані запити проходять.
- **Скріншот:** DevTools Application/Cookies із прихованим значенням cookie та успішний запит профілю.

### Пароль демо-користувача
- **Проблема:** seed містив пароль `password123` у коді.
- **Файл:** `chordbook-backend/scripts/seed.js`, `chordbook-backend/.env.example`
- **До:** `password: 'password123'`
- **Після:** `password: process.env.SEED_USER_PASSWORD`; перед створенням пароль перевіряється, у production `password123` заборонений.
- **Як перевірити:** локально запускати seed лише з безпечним `SEED_USER_PASSWORD`; у production перевірити відмову при `password123`. Не записувати пароль у звіт.
- **Скріншот:** повідомлення про відмову для слабкого production-пароля; пароль на скріншоті приховати.

### A06 — керування вразливими компонентами
- **Проблема:** результати аудиту залежностей потрібно зафіксувати окремо для бекенду та фронтенду.
- **Файли:** `chordbook-backend/package-lock.json`, `chordbook-frontend/package-lock.json`
- **До:** аудит залежностей у межах цієї фази ще не запускався.
- **Після:** початковий `npm audit`: бекенд — 110 advisory (10 low, 40 moderate, 44 high, 16 critical); фронтенд — 25 (9 moderate, 14 high, 2 critical). Після встановлення потрібних фронтенд залежностей оновлений `npm audit` показав бекенд без змін, а фронтенд — 22 (9 moderate, 11 high, 2 critical). Серед значущих знахідок: у бекенді — prototype pollution у `@casl/ability`, проблеми в ланцюжках залежностей Strapi та `sharp`; у фронтенді — Next.js advisory, command injection/argument injection у `cross-spawn`, ReDoS/DoS у glob-пакетах і вразливості PostCSS. Точні виправлення частково потребують узгодженого оновлення; `npm audit fix` і `--force` не запускав.
- **Як перевірити:** виконати `npm audit` окремо з `chordbook-backend` та `chordbook-frontend`; для деталей — `npm audit --json`. Не запускати `npm audit fix --force` без окремого плану оновлення.
- **Скріншот:** підсумок npm audit із рівнями та кількістю advisories.

## Фаза 2 — безпека та якість фронтенду

### XSS-захист текстів пісень
- **Проблема:** HTML із lyrics оброблявся `rehype-raw` без подальшої санітизації.
- **Файли:** `chordbook-frontend/app/songs/[id]/page.tsx`, `chordbook-frontend/lib/lyrics.ts`, `chordbook-frontend/lib/lyrics.test.tsx`
- **До:** `rehypePlugins={[rehypeRaw]}`
- **Після:** `rehypePlugins={[rehypeRaw, [rehypeSanitize, lyricsSanitizeSchema]]}`; schema дозволяє для `span` лише клас `chord-token`. Інші атрибути та небезпечні протоколи видаляються стандартною schema.
- **Як перевірити:** `npm test` — тест перевіряє script, iframe, `on*`, `javascript:` та збереження лише потрібного класу.
- **Скріншот:** тест із payload і безпечний рендер акорду на сторінці пісні.

### Акорди, транспонування та декорування
- **Проблема:** текстова заміна могла змінювати слова, не обробляла коректно бемолі/бас і підсвічувала звичайні слова як акорди.
- **Файли:** `chordbook-frontend/lib/transpose.ts`, `chordbook-frontend/lib/transpose.test.ts`
- **До:** пошук акордів був нечітким глобальним регулярним виразом у всьому тексті.
- **Після:** спільний строгий `isChordToken`; транспонується лише рядок, у якому всі токени є акордами; підтримуються бемолі, slash chords і коректна кінцева межа. Декорування використовує ту саму перевірку, зокрема не підсвічує `a`/`am`.
- **Як перевірити:** `npm test` перевіряє `Bb`, `Eb`, slash chords, фразу `Hello from the chord book` і `Am F C G` +2.
- **Скріншот:** тестовий вивід із успішними кейсами та транспонований рядок у редакторі.

### Перемикач теми
- **Проблема:** Tailwind не був налаштований на перемикання теми класом `.dark`.
- **Файл:** `chordbook-frontend/tailwind.config.js`
- **До:** dark mode не визначено.
- **Після:** `darkMode: 'class'`; наявний `ThemeToggle` додає/знімає `.dark` на `<html>`.
- **Як перевірити:** перемкнути тему та перевірити кольори елементів із `dark:` класами.
- **Скріншот:** той самий екран у світлій і темній темі.

### Захист приватних сторінок
- **Проблема:** `/editor/*` та `/me` не мали middleware-перевірки cookie.
- **Файл:** `chordbook-frontend/middleware.ts`
- **До:** middleware відсутній.
- **Після:** matcher для `/editor/:path*` та `/me` перевіряє наявність `strapi_jwt` (або `JWT_COOKIE_NAME`) і без cookie переспрямовує на `/login`; JWT на клієнті не верифікується.
- **Як перевірити:** у приватному вікні відкрити `/editor/new` і `/me` — очікується redirect; після логіну сторінки відкриваються.
- **Скріншот:** redirect до login і успішно доступна сторінка після авторизації.

### HTTP-статуси Route Handlers
- **Проблема:** помилки Strapi в API songs та my songs маскувалися статусом 401; login також повертав 401 для всіх помилок.
- **Файли:** `chordbook-frontend/lib/apiError.ts`, `chordbook-frontend/lib/authFetch.server.ts`, `chordbook-frontend/lib/authPost.server.ts`, `chordbook-frontend/app/api/songs/route.ts`, `chordbook-frontend/app/api/songs/[id]/route.ts`, `chordbook-frontend/app/api/my/songs/route.ts`, `chordbook-frontend/app/api/auth/login/route.ts`, `chordbook-frontend/lib/apiError.test.ts`
- **До:** будь-яка помилка в цих handler-ах повертала 401.
- **Після:** збережено фактичний HTTP статус upstream Strapi; відсутній JWT — 401, некоректний JSON — 400, помилка/недоступність сервісу логіну — 502, неочікувана внутрішня помилка — 500.
- **Як перевірити:** `npm test` перевіряє передачу статусів 400/403/404/500; перевірити PUT чужої пісні та відсутній токен вручну.
- **Скріншот:** відповіді Network із 403 та 404, окремо — 401 для відсутньої авторизації.

### Заголовки безпеки/CSP
- **Проблема:** застосунок не задавав базові заголовки безпеки.
- **Файл:** `chordbook-frontend/next.config.js`
- **До:** налаштовано лише `output: 'standalone'`.
- **Після:** додані `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` та CSP. У CSP є `'unsafe-inline'` для script/style через наявний inline `beforeInteractive` theme init; це компроміс, який послаблює захист inline-коду.
- **Як перевірити:** відкрити Network response headers і перевірити, що theme init та перемикач теми працюють у production-збірці.
- **Скріншот:** відповідь сторінки з цими заголовками та увімкненим темним режимом.

### Тести та залежності
- **Проблема:** unit-тестів для транспонування та XSS санітизації не було.
- **Файли:** `chordbook-frontend/package.json`, `chordbook-frontend/package-lock.json`, `chordbook-frontend/lib/*.test.*`
- **До:** тестовий runner і sanitize-плагін відсутні.
- **Після:** додано `rehype-sanitize` (runtime) та Vitest (dev), скрипт `npm test`; Vitest встановлено на версію 4.1.12.
- **Як перевірити:** `npm test`.
- **Скріншот:** успішний запуск Vitest із кількістю тестів.

## Фаза 3 — кешування та SEO

### Кеш публічних запитів та інвалідація після запису
- **Проблема:** публічні запити обходили кеш, а після створення/оновлення список і деталі могли залишатись застарілими.
- **Файли:** `chordbook-frontend/lib/api.ts`, `chordbook-frontend/app/api/songs/route.ts`, `chordbook-frontend/app/api/songs/[id]/route.ts`
- **До:** `fetch(url, { cache: 'no-store' })`; Route Handlers не інвалідовували кеш після запису.
- **Після:** списки отримують `next: { revalidate: 60, tags: ['songs'] }`, деталі — тег `song-${id}`; після успішного POST/PUT викликаються `revalidateTag` та `revalidatePath`. Авторизовані helpers залишаються `no-store`.
- **Як перевірити:** створити або змінити пісню, перейти в `/songs` і на сторінку деталі — оновлення мають з'явитися без очікування 60 секунд.
- **Скріншот:** щойно створена/змінена пісня в каталозі та її оновлена сторінка.

### Metadata, sitemap і robots
- **Проблема:** сторінки пісень не мали динамічних title/description/canonical, sitemap і robots.
- **Файли:** `chordbook-frontend/app/songs/page.tsx`, `chordbook-frontend/app/songs/[id]/page.tsx`, `chordbook-frontend/app/sitemap.ts`, `chordbook-frontend/app/robots.ts`, `chordbook-frontend/lib/seo.ts`, `chordbook-frontend/.env.example`
- **До:** `generateMetadata`, sitemap і robots відсутні.
- **Після:** каталог відображає пошуковий запит у metadata; детальна сторінка має title, description без Markdown, Open Graph і canonical. Sitemap пагінує Strapi по 100 записів, robots закриває `/editor`, `/me`, `/api`. Базова адреса береться з `NEXT_PUBLIC_SITE_URL`.
- **Як перевірити:** задати `NEXT_PUBLIC_SITE_URL` у локальному середовищі; перевірити `<title>`, description, canonical, `/sitemap.xml` та `/robots.txt`.
- **Скріншот:** HTML metadata сторінки пісні, sitemap з кількома сторінками даних, robots.txt.

### JSON-LD композиції
- **Проблема:** структуровані дані пісні відсутні.
- **Файли:** `chordbook-frontend/app/songs/[id]/page.tsx`, `chordbook-frontend/lib/seo.ts`, `chordbook-frontend/lib/seo.test.ts`
- **До:** JSON-LD не виводився.
- **Після:** додано `MusicComposition`; JSON серіалізується через `JSON.stringify` і символ `<` екранується як `\\u003c` перед вставкою в script element.
- **Як перевірити:** `npm test` перевіряє захист від `</script>`; у DOM сторінки перевірити script `application/ld+json`.
- **Скріншот:** JSON-LD у DevTools Elements або результаті Schema Markup Validator.

### Frontend env example
- **Проблема:** frontend не мав зразка змінних середовища для локального запуску та SEO URL.
- **Файл:** `chordbook-frontend/.env.example`
- **До:** файл відсутній.
- **Після:** наведені приклади `NEXT_PUBLIC_API_URL`, `API_URL_INTERNAL`, `JWT_COOKIE_NAME` та `NEXT_PUBLIC_SITE_URL`; реальні `.env`/`.env.local` не відкривалися й не змінювалися.
- **Як перевірити:** звірити назви змінних у прикладі з `lib/api.ts`, auth helpers та `lib/seo.ts`; не копіювати тестові значення в production.
- **Скріншот:** файл прикладу змінних без секретів.

## Фаза 4 — мультимовність інтерфейсу

### Вибір мови та UA/EN словник
- **Проблема:** UI був переважно українською, але частина форм і заголовків англійською; мову користувача не зберігали.
- **Файли:** `chordbook-frontend/lib/i18n.ts`, `chordbook-frontend/lib/i18n.server.ts`, `chordbook-frontend/lib/useLanguage.ts`, `chordbook-frontend/components/LanguageToggle.tsx`, `chordbook-frontend/components/Toolbar.tsx`
- **До:** текст був вбудований у компоненти; `<html lang="uk">` був жорстко заданий.
- **Після:** словник UA/EN і нормалізація мови; перемикач у Toolbar зберігає вибір у cookie `lang`, оновлює UI та викликає `router.refresh()`. Root Layout читає cookie і встановлює відповідний `<html lang>`.
- **Як перевірити:** перемикати UA/EN; оновити сторінку та перевірити переклад інтерфейсу й атрибут `<html lang>`.
- **Скріншот:** Toolbar та каталог обома мовами; Elements із `html lang="uk"` і `html lang="en"`.

### Переклад основних сторінок
- **Проблема:** каталог, деталі, логін, редактор, список користувача й картки показували непослідовні мови.
- **Файли:** `chordbook-frontend/app/songs/page.tsx`, `chordbook-frontend/app/songs/[id]/page.tsx`, `chordbook-frontend/app/login/page.tsx`, `chordbook-frontend/app/editor/new/page.tsx`, `chordbook-frontend/app/editor/[id]/page.tsx`, `chordbook-frontend/app/me/page.tsx`, `chordbook-frontend/components/SongCard.tsx`, `chordbook-frontend/components/ThemeToggle.tsx`, `chordbook-frontend/components/LogoutButton.tsx`
- **До:** видимі підписи були статичними або змішаними UA/EN.
- **Після:** основні дії, поля, пошук, стани помилок, тема, каталог, метадані каталогу, назви та навігація локалізовані; дата картки форматується відповідно до мови. Текст пісень і контентні назви залишаються мовою автора.
- **Як перевірити:** пройти головні сторінки та форми на обох мовах; перевірити, що пошук і CRUD-поведінка не змінилися.
- **Скріншот:** каталог, форма входу, редактор та деталі пісні українською й англійською.

### Обробка 401 на сторінці моїх пісень
- **Проблема:** після збереження справжнього HTTP статусу в auth helper сторінка `/me` усе ще шукала старе текстове повідомлення `UNAUTHORIZED`.
- **Файл:** `chordbook-frontend/app/me/page.tsx`
- **До:** `if (err?.message === 'UNAUTHORIZED') redirect('/login')`
- **Після:** `if (err instanceof ApiError && err.status === 401) redirect('/login')`
- **Як перевірити:** з простроченим/відсутнім JWT відкрити `/me`; очікується перехід на `/login`.
- **Скріншот:** redirect із `/me` до сторінки входу.

### Тестування локалізації та обсяг Strapi i18n
- **Проблема:** логіку вибору локалі та формату кількості пісень не перевіряли; локалізація контенту потребує окремої зміни схеми.
- **Файл:** `chordbook-frontend/lib/i18n.test.ts`
- **До:** тестів вибору мови та підпису кількості не було.
- **Після:** додані перевірки fallback до української, англійської локалі та формату кількості.
- **Як перевірити:** `npm test`.
- **Скріншот:** успішний запуск Vitest із locale-тестами.
- **Strapi i18n:** плагін контенту не вмикався і схему даних не змінено. Після окремого підтвердження можна ввімкнути localization у Content-Type Builder для потрібних типів контенту, налаштувати доступні locales у Settings → Internationalization, створити мовні варіанти записів і змінити frontend-запити на `locale=uk`/`locale=en`. Потрібно заздалегідь вирішити, які типи та зв’язки локалізувати, і перевірити міграцію на копії БД.

## Фаза 5 — дрібні доробки

### Видалення пісні власником
- **Проблема:** UI не мав кнопки видалення, а frontend Route Handler не проксирував DELETE.
- **Файли:** `chordbook-frontend/app/songs/[id]/page.tsx`, `chordbook-frontend/components/DeleteSongButton.tsx`, `chordbook-frontend/app/api/songs/[id]/route.ts`, `chordbook-frontend/lib/authPost.server.ts`
- **До:** у detail page був лише Edit; Route Handler мав тільки PUT.
- **Після:** детальна сторінка перевіряє наявність пісні у `/api/my/songs` і показує Delete лише власнику; кнопка викликає DELETE Route Handler, той передає JWT до Strapi, а backend policy залишається остаточним контролем доступу. Після успіху кеш інвалідовується.
- **Як перевірити:** увійти під власником і видалити свою пісню; увійти під іншим користувачем — кнопка має бути відсутня; спроба прямого DELETE чужої пісні має отримати 403 від Strapi.
- **Скріншот:** кнопка власника та результат після видалення; відсутність кнопки для іншого користувача.

### Вибір тональності й темпу
- **Проблема:** редактори надсилали лише назву й lyrics.
- **Файли:** `chordbook-frontend/app/editor/new/page.tsx`, `chordbook-frontend/app/editor/[id]/page.tsx`, `chordbook-frontend/lib/songOptions.ts`, `chordbook-frontend/lib/i18n.ts`
- **До:** `JSON.stringify({ title, lyricsMd })`
- **Після:** обидва редактори надсилають `{ title, lyricsMd, key, bpm }`; select використовують enum тональностей зі Strapi та значення темпу в межах 40–300 BPM.
- **Як перевірити:** створити пісню з відмінними від default тональністю/темпом, відкрити редактор повторно й переконатися, що збережені значення завантажилися.
- **Скріншот:** новий запис і редактор із вибраними key/BPM.

### README та запуск
- **Проблема:** README згадував неіснуючі PM2 ecosystem файли, застарілий пароль seed і недостовірний спосіб запуску.
- **Файл:** `README.md`
- **До:** інструкції посилалися на PM2 `ecosystem.config.js`, `.env.production` та демо-пароль `password123`.
- **Після:** описано фактичні каталоги, env приклади, команди PowerShell для двох серверів, поточні можливості та обмеження seed. Неіснуючі PM2-конфіги прибрано.
- **Як перевірити:** виконати backend `npm run develop`, frontend `npm run dev`, а після окремого безпечного встановлення пароля — `npm run seed`.
- **Скріншот:** README з командами та запущені локальні сторінки/сервери.

## Фаза 6 — безкоштовний деплой

### PostgreSQL-драйвер і env-приклад backend
- **Проблема:** Strapi мав PostgreSQL-конфігурацію, але не мав драйвера `pg`; приклад env не показував параметри production PostgreSQL та `TRANSFER_TOKEN_SALT`.
- **Файли:** `chordbook-backend/package.json`, `chordbook-backend/package-lock.json`, `chordbook-backend/.env.example`
- **До:** у залежностях не було `pg`, env-приклад показував лише SQLite і не містив `TRANSFER_TOKEN_SALT`.
- **Після:** встановлено `pg` звичайним `npm install pg`; додано приклади `DATABASE_URL`/окремих параметрів, SSL, pool та schema. SQLite лишився локальним default; `.env` не відкривався і не змінювався.
- **Як перевірити:** `cd chordbook-backend; npm run build`; локально Postgres-параметри вмикати лише у власному env, не в git.
- **Скріншот:** список безпечних назв змінних у Render; значення секретів мають бути приховані.

### Інструкція Render, Neon/Supabase та Vercel
- **Проблема:** не було відтворюваного порядку деплою, пояснень щодо free-tier обмежень і команд перевірки прав.
- **Файл:** `DEPLOY.md`
- **До:** інструкція деплою відсутня.
- **Після:** додано українські кроки для Neon → Render Strapi → Vercel Next.js, env vars, генерацію секретів, попередження про сон/холодний старт, ефемерну файлову систему, SQLite, квоти/пам'ять, `output: 'standalone'`, role checks, curl smoke tests і скриншоти. Умови тарифів звірені з офіційними посиланнями станом на 8 грудня 2026 року; деплой і live URL не створювалися.
- **Як перевірити:** пройти кроки з власними обліковими записами; GET `/api/songs` має повертати 200, POST без JWT та PUT чужої пісні — 403.
- **Скріншот:** перелік у розділі «Після деплою: звітні скриншоти» документа `DEPLOY.md`.

### Посилання на deploy-документ у README
- **Проблема:** README описував PostgreSQL-драйвер як майбутню роботу та посилався на нестворений deploy guide.
- **Файл:** `README.md`
- **До:** PostgreSQL driver/deploy-конфігурація позначалися як майбутня фаза.
- **Після:** зазначено встановлений `pg` і наявний `DEPLOY.md`.
- **Як перевірити:** відкрити посилання «Деплой» у README.
- **Скріншот:** секція «Деплой» README з робочим посиланням на інструкцію.

## Додаткове покращення авторизації та пісень

### Стан акаунта, реєстрація та приватні маршрути
- **Проблема:** Toolbar показував вихід без перевірки сесії; реєстрації не було, а меню не відповідало стану користувача.
- **Файли:** `chordbook-frontend/components/Toolbar.tsx`, `components/Nav.tsx`, `components/LogoutButton.tsx`, `lib/authCookie.server.ts`, `lib/authSession.server.ts`, `app/api/auth/login/route.ts`, `app/api/auth/register/route.ts`, `app/api/auth/logout/route.ts`, `app/login/page.tsx`, `app/register/page.tsx`, `app/editor/layout.tsx`, `middleware.ts`
- **До:** у навігації завжди був «Вийти»; не було UI та Route Handler для створення акаунта; middleware перевіряв лише `/editor/*` та `/me`.
- **Після:** server Toolbar підтверджує сесію через Strapi `/api/users/me`; гостю показує вхід/реєстрацію, користувачу — ініціал аватара, нікнейм, «Мої пісні», додавання та вихід. Реєстрація викликає `/api/auth/local/register`, а вхід і реєстрація встановлюють 7-денну HttpOnly cookie. `/editor/*`, `/me` і `/my-songs` захищені на middleware-рівні; редактор додатково перевіряє дійсну сесію на сервері.
- **Як перевірити:** у приватному вікні перевірити гостьове меню та redirect; зареєструвати користувача, перевірити ім'я в Toolbar, `/my-songs`, створення пісні та logout. Перевірити, що cookie має HttpOnly і Secure на HTTPS.
- **Скріншот:** гостьове меню, форма реєстрації, меню авторизованого користувача та список його пісень.

### ChordPro редактор і відтворення
- **Проблема:** створення/редагування вимагало ручного введення тексту без preview чи масиву акордів; перегляд не мав засобів для гри.
- **Файли:** `chordbook-frontend/components/SongEditorForm.tsx`, `components/LyricsContent.tsx`, `components/SongPlayer.tsx`, `lib/chordLyrics.ts`, `lib/chordLyrics.test.ts`, `lib/songOptions.ts`, `lib/songOptions.test.ts`, `lib/transpose.ts`, `lib/transpose.test.ts`, `app/editor/new/page.tsx`, `app/editor/[id]/page.tsx`, `app/songs/[id]/page.tsx`
- **До:** редактор показував лише textarea; `chords` не заповнювався автоматично; перегляд мав лише статичний текст.
- **Після:** додано ChordPro `[Am]...`, розпізнавання окремих рядків акордів, живий безпечний preview, швидкі акорди за тональністю, range для BPM та автоформування `chords`. Player має локальне транспонування, autoscroll зі швидкістю та масштабування шрифту.
- **Як перевірити:** створити пісню з `[Am]Текст [C]продовження` і окремим рядком `G D Em C`; зберегти, відкрити деталі, перевірити акорди, транспонування, розмір шрифту й автопрокрутку.
- **Скріншот:** редактор із quick chords і preview; сторінка пісні з controls player.

### Власник і тональності
- **Проблема:** посилання редагування було видимим для всіх; приватна edit-сторінка завантажувала пісню без перевірки належності; schema підтримувала лише мажорні ключі.
- **Файли:** `chordbook-frontend/app/songs/[id]/page.tsx`, `app/editor/[id]/page.tsx`, `app/my-songs/page.tsx`, `app/me/page.tsx`, `app/robots.ts`, `chordbook-backend/src/api/song/content-types/song/schema.json`
- **До:** edit action не залежав від `isOwner`, edit page брав публічний URL напряму, а `/my-songs` не існував.
- **Після:** редагування/видалення видно лише власнику, серверний edit-loader знаходить запис у `/api/my/songs`, додано канонічний маршрут `/my-songs` і сумісний redirect `/me`; robots закриває обидва приватні шляхи. Strapi enum тепер містить мажорні та мінорні ключі, включно з Am.
- **Як перевірити:** під користувачем B відкрити `/editor/<id>` пісні користувача A — має бути 404; прямий update/delete має отримати 403 від backend. Перезапустити Strapi після зміни schema та перевірити створення пісні в Am.
- **Скріншот:** відсутня кнопка редагування для чужої пісні; вибір Am у редакторі.

## ChordBook 2.0 — каталог, гітарний плеєр та імпорт

### Навігація і каталог
- **Проблема:** шапка мала забагато постійно видимих контролів; каталог не фільтрував за тональністю та виконавцем/жанром, а картки показували акорди як неінтерактивні chips.
- **Файли:** `chordbook-frontend/components/Toolbar.tsx`, `components/SongCard.tsx`, `components/ChordBadge.tsx`, `components/ChordDiagram.tsx`, `app/profile/page.tsx`, `app/songs/page.tsx`, `app/globals.css`, `lib/i18n.ts`
- **До:** одна лінія навігації, теми/мови та logout; пошук лише за назвою; жорсткі рамки і великі pill акорди.
- **Після:** адаптивна шапка з пошуком, основною дією і dropdown профілю; тема/мова/logout у dropdown; профіль має власну сторінку. Каталог шукає за назвою/виконавцем/жанром, має фільтр key і інтерактивні акорди. Оновлено тон/відступи/картки й компактний рендер акордів.
- **Як перевірити:** у desktop/mobile переглянути меню гостя та користувача, відкрити dropdown, знайти пісню за виконавцем, змінити фільтр тональності, натиснути chord chip.
- **Скріншот:** шапка desktop/mobile, profile dropdown, filter row і chord diagram dialog.

### ChordPro player
- **Проблема:** акорди займали зайву висоту/простір; не було аплікатур, capo, copy, focus і керування автопрокруткою.
- **Файли:** `chordbook-frontend/components/LyricsContent.tsx`, `components/ChordDiagram.tsx`, `components/SongPlayer.tsx`, `app/songs/[id]/page.tsx`, `app/globals.css`, `lib/lyrics.ts`, `lib/transpose.ts`, `lib/transpose.test.ts`
- **До:** акорди відображались статичними pill, транспонування лише міняло текст, автопрокрутка була checkbox без pause control.
- **Після:** акорди ChordPro компактно показуються над наступним складом і клікабельні; SVG-аплікатури для Am/C/Dm/Em/F/G/D/Bm/A/E, перемикач лівша/правша та варіант F. Player має capo 0–7, транспонування/reset, звучну тональність, швидкість у px/s, start/pause, масштаб, copy та focus mode.
- **Як перевірити:** відкрити демо-пісню з ChordPro, відкрити діаграму акорду, перемкнути handedness/F fingering, змінити capo/transpose, запустити/поставити autoscroll на паузу, скопіювати текст і увімкнути focus.
- **Скріншот:** акорди над словами, F fingering diagram та нижня панель player.

### Фільтрований пошук і власний demo seed
- **Проблема:** не було безпечного повторюваного механізму наповнення нової Strapi БД; запит на готові сучасні хітові тексти потребує ліцензії.
- **Файли:** `chordbook-frontend/app/songs/page.tsx`, `chordbook-backend/scripts/seed-library.js`, `chordbook-backend/package.json`, `chordbook-backend/.env.example`, `README.md`, `DEPLOY.md`
- **До:** backend seed містив лише одну базову демо-пісню й не мав окремої idempotent команди каталогу.
- **Після:** пошук каталогу включає назву, виконавця та жанр і фільтр key. Додано `npm run seed:library` із трьома оригінальними ChordPro демо-піснями: «Теплий світанок», «Open Road», «Місто не спить», авторами seed позначені `ChordBook Sessions` / `Original Demo`. Сід не перезаписує пісні; optional `SEED_OWNER_ID` прив'язує owner.
- **Як перевірити:** для тестової БД виконати `npm run seed:library` двічі — другий запуск не має створити дублі; перевірити published status, artist/genre, key/BPM/chords і каталог. Для заповнення відомими композиціями використовуйте лише власний/ліцензований текст і акорди.
- **Скріншот:** успішний запуск seed та каталог з оригінальними демо-треками.

### Стійкий пошук каталогу пісень
- **Проблема:** помилка HTTP, мережі або JSON-відповіді Strapi не перехоплювалась серверною сторінкою `/songs` і спричиняла Next.js server-side exception; пошук із кирилицею й фільтр тональності не мали окремих тестів.
- **Файли:** `chordbook-frontend/app/songs/page.tsx`, `chordbook-frontend/lib/api.ts`, `chordbook-frontend/lib/songSearch.ts`, `chordbook-frontend/lib/i18n.ts`, `chordbook-frontend/lib/api.test.ts`, `chordbook-frontend/lib/songSearch.test.ts`
- **До:** сторінка безпосередньо очікувала успішний `getSongs()`, а збої API пробивалися як виняток під час серверного рендерингу.
- **Після:** `q` нормалізується (Unicode NFC, пробіли, порожні/повторні значення та довжина) і фільтрує лише реальні текстові поля Song `title` і `lyricsMd`; `key` обмежений переліком допустимих тональностей. Фільтри Strapi v4 формуються централізовано, параметри URL кодуються стандартним `URL`, а API-помилки дають локалізований fallback замість server exception.
- **Як перевірити:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` у `chordbook-frontend`; відкрити `/songs?q=Київ&key=A_minor`, перевірити порожній пошук, неправильний `key` та тимчасово недоступний Strapi.
- **Скріншот:** каталог після пошуку кирилицею й фільтра тональності; окремо — зрозуміле повідомлення при недоступному API.

### Власні пісні, публікація та секції ChordPro
- **Проблема:** `owner` призначався до стандартної обробки create, де sanitization могла прибрати relation; `/my-songs` не гарантовано включав чернетки; секції не враховували мову інтерфейсу.
- **Файли:** `chordbook-backend/src/api/song/controllers/song.js`, `src/api/song/utils/create-song-data.js`, `src/api/song/routes/song.js`, `src/api/song/policies/is-owner.js`, `src/index.js`, `chordbook-frontend/app/my-songs/page.tsx`, `app/api/songs/[id]/publication/route.ts`, `components/SongPublicationButton.tsx`, `components/LyricsContent.tsx`, `lib/transpose.ts`, `lib/i18n.ts` та тести.
- **До:** `owner` додавався до request data перед `super.create(ctx)`; `decorateLyrics(markdown)` форматував мітки без локалі.
- **Після:** вхідні поля перевіряються/санітизуються, після чого owner примусово задається з JWT, перевіряється у збереженому записі; у разі помилки запис видаляється й API повертає помилку. `/api/my/songs` шукає за `owner.id` у `publicationState: 'preview'`; owner-only endpoint керує `publishedAt`. `decorateLyrics(markdown, language)` локалізує англійські/українські теги та зберігає номер секції.
- **Як перевірити:** `npm test` у backend; frontend `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`; backend `npm run build` та `node --check` змінених JS-файлів. Перевірити створення пісні, її наявність у `/my-songs`, перемикання draft/published та заголовки у preview/player при обох мовах.
- **Скріншот:** створена пісня в `/my-songs` зі статусом і діями; draft прихований з каталогу; секції пісні українською та англійською.

### Покращення навігації, каталогу та плеєра
- **Проблема:** мобільної навігації не було, а меню не мало керованого закриття за маршрутом і Escape; картки каталогу й власних пісень не виділяли ключові дані; у плеєрі бракувало метронома та окремого списку акордів.
- **Файли:** `chordbook-frontend/components/HeaderMenus.tsx`, `components/Toolbar.tsx`, `components/SongCard.tsx`, `components/ChordBadge.tsx`, `components/SongPlayer.tsx`, `app/my-songs/page.tsx`, `app/songs/[id]/page.tsx`, `lib/i18n.ts`, `lib/metronome.ts`, `lib/metronome.test.ts`.
- **До:** меню профілю було статичним `<details>`, `SongPlayer` не отримував BPM/ID пісні й показував акорди без окремої панелі.
- **Після:** мобільне й профільне меню закриваються за кліком, зміною маршруту та Escape; картки показують тональність, BPM, статус і акорди; плеєр має BPM-метроном з акцентом першої долі, список акордів із діаграмами та керування шрифтом/прокруткою у мобільному вигляді. Таймер і AudioContext очищуються при вимкненні, зміні пісні й unmount.
- **Як перевірити:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` у `chordbook-frontend`; відкрити `/songs`, перевірити мобільне меню та Escape, відкрити пісню з BPM і перевірити метроном, діаграми, транспонування, capo й focus mode.
- **Скріншот:** мобільне меню у відкритому стані; картки каталогу та `/my-songs`; панель акордів і керування метрономом у плеєрі.

### Повноекранний режим фокусу
- **Проблема:** portal-оверлей порушив розкладку плеєра, а відступ `space-y-6` батьківського контейнера зсував fixed overlay вниз і залишав шапку видимою.
- **Файли:** `chordbook-frontend/components/SongPlayer.tsx`, `lib/playerFocus.ts`, `lib/playerFocus.test.ts`, `tailwind.config.js`.
- **До:** portal переносив player із контексту сторінки; inherited `margin-top` 24px від `space-y-6` залишав проріз над fixed overlay.
- **Після:** portal прибраний; плеєр лишається у своєму DOM-потоці з `fixed inset-0 z-50 !mt-0` і непрозорим фоновим кольором. Усі блоки йдуть звичайним потоком; document scroll lock та вихід по Escape/зміні маршруту збережені.
- **Як перевірити:** frontend `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`; увімкнути focus mode і перевірити повне покриття viewport, блокування сторінки, Escape та відновлення overflow; змінити маршрут, перевірити, що фокус і звукові/scroll таймери зупинені.
- **Скріншот:** плеєр у focus mode на мобільному й десктопі з видимою компактною панеллю та без хедера поверх.

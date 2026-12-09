# Деплой ChordBook

Інструкція для навчального демо: Strapi 4.24.5 на Render, PostgreSQL на Neon і Next.js 14 на Vercel. URL робочої версії з'явиться лише після вашого деплою; жоден сервіс від мого імені не створювався.

> **Важливо про безкоштовні плани.** Умови й квоти змінюються. Перевірено за офіційними сторінками 8 грудня 2026 року. Ця схема підходить для демонстрації, але не гарантує постійну доступність чи придатність для production.

## Архітектура та обмеження

- **База — Neon Free (рекомендовано).** На дату перевірки: до 100 CU-годин на проєкт, 1 GB на проєкт, 20 GB на акаунт і 5 GB egress на проєкт; compute засинає після періоду бездіяльності. Квоти можуть бути змінені. Render Free PostgreSQL має 1 GB, але термін дії — 30 днів із коротким grace period, після якого дані видаляються; не використовуйте його для постійного зберігання.
- **Альтернатива — Supabase Free.** На дату перевірки: 500 MB бази та до двох активних проєктів; проєкт може призупинятися після тижня неактивності. Перевірте актуальні умови перед вибором.
- **Strapi — Render Free Web Service.** План має 512 MB RAM і 0.1 CPU; сервіс засинає після 15 хв без вхідного трафіку, а пробудження може тривати близько хвилини. Є місячна квота безкоштовних instance-hours. Файлова система тимчасова: локальні завантаження зникають після перезапуску, сну або нового деплою. SQLite на такому сервісі непридатний для збереження даних.
- **Пам'ять Strapi.** Збірка `strapi build` та робота Strapi можуть не вміститися у 512 MB. `NODE_OPTIONS=--max-old-space-size=384` лише обмежує V8 heap, а не додає RAM; це можна спробувати для build, але результат не гарантований. Якщо build завершується OOM, збирайте на машині/CI з більшою пам'яттю або використайте план із більшою RAM. Локальна збірка не усуне можливий OOM під час роботи Strapi на 512 MB.
- **Uploads.** Не покладайтеся на локальний `public/uploads` Render. Для постійних зображень налаштуйте зовнішнє сховище на кшталт Cloudinary; ця інтеграція тут не налаштовується.
- **Frontend — Vercel Hobby.** Застосовується до personal, non-commercial використання; є місячні квоти та обмеження, які можуть змінюватися. Навчальний проєкт може відповідати цим умовам, але перед публікацією перевірте правила тарифу. Не зберігайте там чутливі або чужі дані без належного дозволу.
- **Render/Vercel не дають гарантій доступності на безкоштовних тарифах.** Для реального production використовуйте тарифи з достатніми ресурсами, постійною БД, резервними копіями та зовнішнім медіасховищем.

## 1. Створіть PostgreSQL у Neon

1. Створіть проєкт у Neon і збережіть connection string у менеджері паролів.
2. Для Strapi використовуйте **pooled connection string** (hostname зазвичай містить `-pooler`) і SSL. Не вставляйте секретний URL у код, README, скриншоти чи чат.
3. Strapi не переносить дані з локального SQLite автоматично. Створіть контент на новому сервері або окремо виконайте перевірене перенесення даних; не копіюйте демо-користувача зі слабким паролем.

## 2. Згенеруйте секрети Strapi

Запустіть локально для кожного секрету окремо:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Створіть чотири різні значення для `APP_KEYS`, `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT` і `JWT_SECRET`. `APP_KEYS` має містити чотири окремі випадкові ключі, розділені комами. Не використовуйте приклади зі `.env.example` як production-секрети.

## 3. Створіть Strapi Web Service на Render

Під'єднайте репозиторій і створіть Web Service з такими налаштуваннями:

| Налаштування | Значення |
|---|---|
| Root Directory | `chordbook-backend` |
| Runtime | Node |
| Build Command | `npm ci && npm run build` |
| Start Command | `npm run start` |

У Render Environment додайте:

| Змінна | Значення |
|---|---|
| `NODE_ENV` | `production` |
| `HOST` | `0.0.0.0` |
| `PUBLIC_URL` | Публічний URL цього Render service, наприклад `https://<service>.onrender.com` |
| `APP_KEYS` | Чотири різні ключі через кому |
| `API_TOKEN_SALT` | Згенерований секрет |
| `ADMIN_JWT_SECRET` | Згенерований секрет |
| `TRANSFER_TOKEN_SALT` | Згенерований секрет |
| `JWT_SECRET` | Згенерований секрет |
| `CORS_ORIGIN` | Тимчасово `http://localhost:3000`; після деплою frontend замініть на його точний origin |
| `DATABASE_CLIENT` | `postgres` |
| `DATABASE_URL` | Pooled connection string Neon |
| `DATABASE_SSL` | `true` |
| `DATABASE_SSL_REJECT_UNAUTHORIZED` | `true` |
| `DATABASE_POOL_MIN` | `0` |
| `DATABASE_POOL_MAX` | `5` |
| `DATABASE_SCHEMA` | `public` |

`DATABASE_URL` можна замінити окремими `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`, `DATABASE_USERNAME` і `DATABASE_PASSWORD`. Не задавайте одночасно суперечливі значення. `PORT` Render передає автоматично; вручну його задавати не потрібно.

У репозиторії вже є PostgreSQL-конфігурація в `config/database.js` та драйвер `pg`. При потребі спробувати обмеження heap лише на build змініть Build Command на:

```sh
npm ci && NODE_OPTIONS=--max-old-space-size=384 npm run build
```

Це не гарантує успіху при 512 MB і не збільшує доступну пам'ять. Перевірте логи першого деплою. Якщо Strapi не стартує або завершується через нестачу пам'яті, потрібен ресурсний план із більшою RAM; для free-плану надійного обходу немає.

Після першого успішного старту відкрийте `https://<service>.onrender.com/admin` і створіть адміністратора. Це обліковий запис Strapi Admin, не користувач API. Для створення та редагування пісень окремо створіть API-користувача через **Users & Permissions → Users** і призначте роль `Authenticated`. Bootstrap у `src/index.js` налаштовує потрібні права цієї ролі під час запуску. Переконайтеся, що публічне читання пісень дозволене.

Для самостійної реєстрації перевірте **Settings → Users & Permissions Plugin → Advanced Settings → Enable sign-ups**. Strapi 4 за замовчуванням дозволяє sign-up, але цей перемикач могли вимкнути в налаштуваннях.

## 4. Створіть frontend на Vercel

Імпортуйте той самий репозиторій у Vercel:

| Налаштування | Значення |
|---|---|
| Root Directory | `chordbook-frontend` |
| Framework Preset | Next.js |
| Build Command | Автоматичне визначення Next.js |

Додайте змінні для Production (і Preview, якщо потрібно):

| Змінна | Значення |
|---|---|
| `NEXT_PUBLIC_API_URL` | Публічний URL Strapi, наприклад `https://<service>.onrender.com` |
| `API_URL_INTERNAL` | Той самий публічний URL Strapi |
| `JWT_COOKIE_NAME` | `strapi_jwt` |
| `NEXT_PUBLIC_SITE_URL` | Точний origin Vercel deployment, наприклад `https://<project>.vercel.app` |

У `.env.example` наведені назви змінних; додайте реальні значення лише у налаштуваннях Vercel/Render, не в git. Після зміни `NEXT_PUBLIC_*` потрібно створити новий deployment, бо ці значення вбудовуються під час build.

`HttpOnly`/`Secure` cookie встановлює Route Handler на домені самого Vercel frontend, тому браузер відправляє його до same-origin `/api/...`; він не мусить ділитися cookie напряму з доменом Strapi. `output: 'standalone'` у Next config залишає артефакт для self-hosting, але Vercel використовує власну інтеграцію Next.js: не запускайте на Vercel `node .next/standalone/server.js` і не змінюйте через це Root Directory.

## 5. Дозвольте frontend у CORS та перевірте ролі

Після отримання постійного Vercel URL встановіть у Render:

```text
CORS_ORIGIN=https://<project>.vercel.app
```

Це має бути точний origin без шляху та без завершального `/`. Для кількох дозволених origin використовуйте коми, наприклад `https://<project>.vercel.app,http://localhost:3000`. Не використовуйте `*` для приватних запитів. Застосуйте зміну/перезапустіть Render service.

Перевірте у Strapi, що:

- Public має право читати пісні;
- Authenticated має потрібні create/update/delete права (bootstrap налаштовує їх автоматично);
- API-користувач може увійти через frontend;
- пісня, створена API-користувачем, отримує власника, а чужі пісні не можна змінювати/видаляти.

## 6. Порядок smoke-перевірки

1. Створити PostgreSQL у Neon.
2. Задеплоїти Strapi на Render і налаштувати секрети та PostgreSQL.
3. Створити адміністратора на `/admin`.
4. Перевірити права ролей і створити API-користувача.
5. Створити пісню або імпортувати дані; не використовувати `password123`.
6. Задеплоїти frontend на Vercel і перевірити публічну сторінку.
7. Вказати точний Vercel origin у `CORS_ORIGIN` Render та перезапустити backend.
8. Перевірити login, створення, редагування, видалення власної пісні та `/me`.

Для трьох оригінальних демонстраційних композицій можна виконати `npm run seed:library` з каталогу backend після успішного під'єднання Strapi до Render/Neon. Команда не перезаписує наявні пісні. Якщо потрібно, задайте `SEED_OWNER_ID` (числовий ID API-користувача) у Render Environment до запуску; без цього записи будуть публічними, але без owner і не редагуватимуться через API. Не запускайте імпорт чужих текстів/транскрипцій, якщо немає прав на їх використання.

Команди для PowerShell (`curl.exe`, щоб уникнути псевдоніма PowerShell):

```powershell
curl.exe -i "https://<service>.onrender.com/api/songs"
```

Очікується `200` і список пісень.

```powershell
curl.exe -i -X POST "https://<service>.onrender.com/api/songs" `
  -H "Content-Type: application/json" `
  --data-binary "{}"
```

Очікується `403` для POST без токена.

Щоб перевірити заборону PUT чужої пісні, створіть пісню користувачем A, отримайте токен іншого користувача B та виконайте:

```powershell
curl.exe -i -X PUT "https://<service>.onrender.com/api/songs/<song-id>" `
  -H "Authorization: Bearer <JWT_USER_B>" `
  -H "Content-Type: application/json" `
  --data-binary '{"data":{"title":"Forbidden change"}}'
```

Очікується `403`. Підставляйте токен лише локально; не зберігайте його в історії звіту, скриншотах чи публічних логах. Якщо фактична схема API відрізняється, використайте валідне поле пісні, зберігаючи тест на чужий `song-id`.

## 7. Після деплою: звітні скриншоти

- Render Environment: видно назви змінних, але всі значення секретів приховані.
- Render успішний deployment/logs і відкритий `/admin` (без облікових даних).
- Vercel deployment із доменом і статусом Ready.
- Робочий URL: каталог і сторінка пісні.
- Перевірка захисту: результат `403` для POST без токена; не показуйте JWT у PUT-тесті.
- Mozilla Observatory для публічного frontend URL.
- Lighthouse для публічної сторінки (Performance, Accessibility, Best Practices, SEO).

Не додавайте у звіт паролі, токени, connection strings або значення секретів.

## Офіційні джерела умов та документації

Перевірено 8 грудня 2026 року; повторно перевірте сторінки перед реальним деплоєм:

- [Render Free services](https://render.com/docs/free) та [Render pricing](https://render.com/pricing)
- [Render environment variables](https://render.com/docs/configure-environment-variables)
- [Neon pricing](https://neon.com/pricing) та [Neon connection strings](https://neon.com/docs/connect/connect-from-any-app)
- [Supabase pricing](https://supabase.com/pricing)
- [Vercel pricing](https://vercel.com/pricing) та [Vercel Terms](https://vercel.com/legal/terms)
- [Next.js output configuration](https://nextjs.org/docs/app/api-reference/config/next-config-js/output)
- [Strapi database configuration](https://docs.strapi.io/dev-docs/configurations/database)
- [Node.js `--max-old-space-size`](https://nodejs.org/api/cli.html#--max-old-space-sizesize-in-mib)

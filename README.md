# ChordBook

ChordBook — застосунок для зберігання пісень та акордів. Backend: Strapi 4.24.5; frontend: Next.js 14 App Router, TypeScript і Tailwind CSS.

## Структура

- `chordbook-backend/` — Strapi API, SQLite для локального запуску, скрипти seed/backfill.
- `chordbook-frontend/` — Next.js інтерфейс і Route Handlers-проксі для авторизованих операцій.
- `run.sh` — допоміжний запуск обох серверів у Bash-середовищі.

## Вимоги

- Node.js 20 (проєкт Strapi вказує підтримку Node 18–20; перевірте вимоги встановленої версії Strapi).
- npm.

## Змінні середовища

Скопіюйте приклади у відповідні `.env` файли та за потреби змініть локальні значення. Не комітьте `.env` або `.env.local`.

### Backend: `chordbook-backend/.env`

Приклад назв і локальних значень є у `chordbook-backend/.env.example`:

- Strapi: `HOST`, `PORT`, `APP_KEYS`, `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `JWT_SECRET`, `PUBLIC_URL`.
- CORS: `CORS_ORIGIN` — один або кілька origin через кому.
- Seed: `SEED_USER_PASSWORD` — пароль демо-користувача; задайте його самостійно перед `npm run seed`. У production слабкий `password123` заборонений.
- База: локально використовується `DATABASE_CLIENT=sqlite` і `DATABASE_FILENAME`; PostgreSQL доступний через `pg`, `DATABASE_URL` або host/port/name/user/password та SSL налаштування.

### Frontend: `chordbook-frontend/.env.local`

Приклад у `chordbook-frontend/.env.example`:

- `NEXT_PUBLIC_API_URL` — адресу Strapi використовує браузерний код.
- `API_URL_INTERNAL` — адресу Strapi використовують серверні helpers та Route Handlers.
- `JWT_COOKIE_NAME` — назва cookie JWT; за замовчуванням `strapi_jwt`.
- `NEXT_PUBLIC_SITE_URL` — базова публічна адреса сайту для canonical, sitemap і robots.

Локально значення обох API URL зазвичай `http://localhost:1337`, а `NEXT_PUBLIC_SITE_URL` — `http://localhost:3000`. Для production використовуйте відповідні URL розгорнутих сервісів і сильні випадкові секрети.

## Локальний запуск у PowerShell

У першому терміналі:

```powershell
Set-Location .\chordbook-backend
npm install
npm run develop
```

У другому терміналі:

```powershell
Set-Location .\chordbook-frontend
npm install
npm run dev
```

Frontend: <http://localhost:3000>; Strapi API та адмінка: <http://localhost:1337> і <http://localhost:1337/admin>.

`run.sh` можна використовувати в Bash-сумісному середовищі; він виконує `npm install` і запускає обидва dev-сервери. У Windows рекомендований ручний запуск у двох PowerShell-терміналах.

## Seed та дані

Для створення демо-користувача задайте `SEED_USER_PASSWORD` у backend `.env`, потім з каталогу backend виконайте:

```powershell
npm run seed
```

Не використовуйте `password123` у production. Скрипт `scripts/backfill-owner.js` призначає власника лише пісням без owner; після резервної копії БД запустіть його з ID користувача:

```powershell
node .\scripts\backfill-owner.js <user-id>
```

Скрипт `npm run replace-songs` замінює наявні записи пісень. Перед запуском зробіть резервну копію; не запускайте на важливій БД без перевірки його коду.

## Перевірки

Frontend:

```powershell
npm test
npm run lint
npm run typecheck
npm run build
```

Backend:

```powershell
npm run build
npm audit
```

Наразі backend не має окремих npm scripts для lint/typecheck/test. Аудит залежностей можна також виконати з каталогу frontend через `npm audit`.

## Основні можливості

- Публічний каталог пісень, пошук і сторінки деталей.
- Реєстрація та вхід через Strapi users-permissions; JWT зберігається у HttpOnly cookie, приватні маршрути перевіряють сесію через `/api/users/me`.
- Для гостя доступні вхід/реєстрація, для користувача — нікнейм, `/my-songs`, створення пісні та вихід.
- Редактор підтримує ChordPro (`[Am]текст [C]продовження`), live preview, швидкі акорди, автоматичне заповнення `chords` і вибір мажорної/мінорної тональності та BPM.
- Сторінка пісні має транспонування без зміни оригіналу, автопрокрутку зі швидкістю та масштабування тексту.
- UA/EN для інтерфейсу через cookie `lang`; локалізацію контенту Strapi не активовано.
- Кешування публічних запитів, sitemap, robots, metadata та JSON-LD.

## Примітки щодо безпеки

- Операції створення/оновлення/видалення пісень потребують авторизації й перевірки власника.
- Пісні без owner недоступні для зміни через API, доки власника не буде безпечно призначено.
- `.env`, `.env.local`, `.tmp` і `uploads` мають бути виключені з Git.
- `npm audit` у поточних залежностях повідомляє про вразливості; перевіряйте сумісні виправлення й не застосовуйте `--force` без окремого плану оновлення.

## Деплой

Кроки, параметри Render/Vercel та актуальні застереження безкоштовних планів описані у [DEPLOY.md](./DEPLOY.md).

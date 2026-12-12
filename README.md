# Film Mood 1.1.0

Film Mood підбирає один фільм за жанром, настроєм і компанією. Інтерфейс написаний на Ionic, Angular і TypeScript. Для Android використовується Capacitor.

Після привітання користувач обирає жанр, настрій і компанію. На кроці 5 застосунок автоматично запитує рекомендацію в Gemini. Результат містить назву, рік, тривалість, короткий опис і пояснення підбору. Можна попросити інший фільм, повернутися до вибору або почати спочатку.

## Запуск

Потрібні Git, Node.js 24.15 або новіша версія гілки 24.x та npm.

```sh
git clone --branch lab4 https://github.com/dtimasik-a11y/lab4.git film-mood
cd film-mood
npm ci
```

Для локального зберігання ключа під паролем виконайте `npm run protect:env`. Команда бере `GEMINI_API_KEY` із середовища або запитує ключ у терміналі. За потреби створіть його в [Google AI Studio](https://aistudio.google.com/apikey). Введіть двічі пароль від 16 символів і збережіть його в менеджері паролів.

Команда створює локальний `.env.encrypted` із шифруванням AES-256-GCM та виведенням ключа через scrypt. Якщо файл існує, `npm run start:api` запитує пароль і завершується при помилці розшифрування. Для зміни пароля спочатку збережіть резервну копію та перемістіть файл за межі репозиторію, потім повторіть налаштування з вихідним ключем.

Коли зашифрованого файлу немає, сервер читає `GEMINI_API_KEY` зі змінних середовища або локального `.env`. Шифрування файлу залишає попередні копії ключа в їхніх джерелах. Git ігнорує обидва локальні файли.

У двох терміналах з кореня репозиторію запустіть `npm run start:api` та `npm start`. Відкрийте [застосунок](http://localhost:4200). Angular пересилає `/api/recommendation` до локального сервера на `127.0.0.1:8787`.

Для демонстрації перших трьох екранів лабораторної №4 достатньо `npm start`. Дані жанру й настрою є в застосунку.

## Gemini API

`POST /api/recommendation` приймає `genre`, `mood` і `company` як ID з [переліку варіантів](src/app/services/film-mood-options.json). Для іншого фільму застосунок додає `exclude` з оригінальною назвою та роком попереднього. Сервер перевіряє параметри, запитує структурований JSON у Gemini, перевіряє поля й повертає рекомендацію. Ключ використовується тільки сервером. Модель за замовчуванням — `gemini-3.1-flash-lite`. Її можна змінити через `GEMINI_MODEL`.

Для розгортання вебверсії опублікуйте `www/` і проксіюйте `/api/recommendation` до Node-сервера під тим самим доменом. Налаштуйте видачу `index.html` для маршрутів Angular. За замовчуванням API слухає тільки loopback. Публічний проксі має обмежувати запити до API, щоб керувати квотою Gemini. Докладніше про зберігання ключа є в [довідці Gemini](https://ai.google.dev/gemini-api/docs/api-key).

## Перевірки

```sh
npm run lint
npm test -- --watch=false
npm run test:api
npm run build
```

Автоматичні тести API використовують тестові відповіді й працюють без ключа. Маршрут для ручного проходження і стани помилок є в [перевірках](src/docs/verification.md).

## Android

Для встановленого Android-застосунку вкажіть HTTPS-адресу розгорнутого `/api/recommendation` у `recommendationApiUrl` у [production-конфігурації Angular](src/environments/environment.prod.ts). На Node-сервері дозвольте `FILM_MOOD_APP_ORIGIN=https://localhost`, якщо використовується стандартний origin Capacitor. У клієнтській конфігурації потрібна лише адреса API. [Налаштування Capacitor](https://capacitorjs.com/docs/config)

Зберіть застосунок командою `npm run build`, синхронізуйте Android-проєкт через `npx cap sync android` і відкрийте його через `npx cap open android`. Потрібні Android Studio та Android SDK.

## Figma MCP у Codex

У репозиторії є [конфігурація Figma MCP](.codex/config.toml) для Codex. Вона вказує на офіційний сервер Figma через HTTPS. Figma MCP потрібен для роботи агента з макетами. Для запуску застосунку достатньо Node.js і npm.

1. Відкрийте корінь репозиторію в Codex і підтвердьте довіру до проєкту, якщо Codex запитає.
2. У терміналі з кореня репозиторію запустіть вхід через OAuth.

   ```sh
   codex mcp login figma
   ```

   Якщо CLI повертає `No MCP server named 'figma' found`, передайте адресу на час входу. Ця команда використовує той самий сервер і зберігає лише локальні облікові дані OAuth.

   ```sh
   codex -c 'mcp_servers.figma.url="https://mcp.figma.com/mcp"' mcp login figma
   ```

3. Підтвердьте доступ у браузері та відкрийте нову сесію Codex. Для перегляду стану серверів у CLI скористайтеся `/mcp`.
4. Попросіть Codex через Figma MCP прочитати структуру привітального фрейму `48:339`, посилання на який є в [DESIGN.md](DESIGN.md#макети-figma). Отримання структури фрейму підтверджує, що ваш акаунт має доступ до конкретного макета.

Доступ до файлу визначається правами вашого акаунта Figma. OAuth-дані зберігаються локально в Codex. Для повторного входу або діагностики скористайтеся [навичкою Figma MCP](.agents/skills/figma-to-ionic-screen/SKILL.md). [Документація Codex MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli) · [Документація Figma MCP](https://developers.figma.com/docs/figma-mcp-server/remote-server-installation/)

## Документація

| Файл | Зміст |
| --- | --- |
| [DESIGN.md](DESIGN.md) | Фрейми Figma, реалізовані стани та стилі |
| [AGENTS.md](AGENTS.md) | Інструкції для роботи агента в репозиторії |
| [first-screens.md](docs/first-screens.md) | Лабораторне завдання та критерії приймання |
| [Звіт лабораторної №4](docs/lab4-report.md) | Аудит критеріїв, результати та матеріали для захисту |
| [initial-state.md](src/docs/initial-state.md) | Вихідний стан проєкту |
| [verification.md](src/docs/verification.md) | Перевірки сценарію, API й дизайну |
| [SKILL.md](.agents/skills/figma-to-ionic-screen/SKILL.md) | Робота з Figma MCP і перенесення макетів у Ionic |

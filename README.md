# Film Mood

Film Mood — мобільний прототип підбору фільмів за жанром і настроєм. Написаний на Ionic, Angular і TypeScript. Для Android використовується Capacitor.

Користувач починає на привітальному екрані, обирає один із шести жанрів і один із шести настроїв. Вибір зберігається під час навігації. На останньому реалізованому екрані застосунок показує короткий підсумок вибору. Екрани вибору компанії та результату наразі існують у Figma. Дані жанрів і настроїв локальні, а інтеграція з каталогом фільмів ще попереду.

## Запуск

Потрібні Git, Node.js 24.15 або новіша версія гілки 24.x та npm.

```sh
git clone --branch lab4 https://github.com/dtimasik-a11y/lab4.git film-mood
cd film-mood
npm ci
npm start
```

Відкрийте [локальний застосунок](http://localhost:4200). Команди перевірки можна запускати окремо.

```sh
npm run lint
npm test -- --watch=false
npm run build
```

`npm run build` записує вебзбірку у `www/`. Для запуску на Android після збірки виконайте `npx cap sync android` і `npx cap open android`. Для цього потрібні Android Studio та налаштований Android SDK.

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
4. Попросіть Codex через Figma MCP прочитати структуру привітального фрейму `48:339`, посилання на який є в [DESIGN.md](src/docs/DESIGN.md#макети-figma). Отримання структури фрейму підтверджує, що ваш акаунт має доступ до конкретного макета.

Доступ до файлу визначається правами вашого акаунта Figma. OAuth-дані зберігаються локально в Codex. Для повторного входу або діагностики скористайтеся [навичкою Figma MCP](.agents/skills/figma-to-ionic-screen/SKILL.md). [Документація Codex MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli) · [Документація Figma MCP](https://developers.figma.com/docs/figma-mcp-server/remote-server-installation/)

## Документація

| Файл | Зміст |
| --- | --- |
| [DESIGN.md](src/docs/DESIGN.md) | П’ять фреймів Figma, реалізовані стани та стилі |
| [AGENTS.md](AGENTS.md) | Інструкції для роботи агента в репозиторії |
| [first-screens.md](src/docs/first-screens.md) | Лабораторне завдання та критерії приймання |
| [initial-state.md](src/docs/initial-state.md) | Вихідний стан проєкту |
| [SKILL.md](.agents/skills/figma-to-ionic-screen/SKILL.md) | Робота з Figma MCP і перенесення макетів у Ionic |

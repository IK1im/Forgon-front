# Forgon Web

Frontend игровой библиотеки **Forgon** (React + Vite + TypeScript). Стиль вдохновлён Steam, интерфейс на русском языке.

## Требования

- Node.js 20+
- Backend [Forgon](https://github.com/HarryShapor/Forgon) на `http://localhost:8080`

## Запуск

```bash
cp .env.example .env
npm install
npm run dev
```

Приложение: http://127.0.0.1:5173  
Dev-сервер проксирует запросы `/api` на `http://127.0.0.1:8080`.

Учётные записи (из сидов бэкенда):

- `demo` / `demo123`
- `admin` / `admin123`

## BDD / e2e

Тест-план: `e2e/TESTPLAN.md`. Сценарии Gherkin (русский): `e2e/features/`.

```bash
npx playwright install chromium
# backend Forgon + Postgres
# npm run dev
npm run test:e2e
```

Отчёт после прогона: `cucumber-report.html` (открывать в браузере).

Для запуска с видимым окном браузера: `npm run test:e2e:headed`.

## Скрипты

| Команда | Описание |
|---|---|
| `npm run dev` | Dev-сервер |
| `npm run build` | Production-сборка |
| `npm run test:e2e` | Cucumber + Playwright |
| `npm run test:e2e:headed` | Cucumber + Playwright (headed) |

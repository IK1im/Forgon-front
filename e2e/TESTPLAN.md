# BDD тест-план Forgon Web

Сценарии Gherkin в `e2e/features/` описывают ожидаемое поведение UI.

## Покрытие

| Feature | Что проверяем |
|---|---|
| `auth.feature` | Логин demo, редирект `/library` без токена, logout |
| `catalog.feature` | Сетка каталога, поиск, карточка игры и ПК-требования |
| `library.feature` | Добавление в библиотеку, редактирование статуса/часов/ачивок |
| `profile.feature` | Счётчики статистики, friend-код, сохранение профиля |
| `friends.feature` | Страница друзей и форма заявки |
| `collections.feature` | Создание публичной подборки |
| `admin.feature` | Админ видит CRUD; demo не видит пункт меню |

## Предусловия

1. Backend Forgon + PostgreSQL на `:8080` с сидами
2. Frontend `npm run dev` на `:5173`
3. `npx playwright install chromium`

## Запуск

```bash
npm run test:e2e
npm run test:e2e:headed
```

После прогона формируется `cucumber-report.html` в корне проекта.

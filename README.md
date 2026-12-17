# Система замовлень ресторану

Курсова робота з баз даних.

## Опис проєкту

Проєкт представляє backend-додаток для управління
замовленнями ресторану. Система дозволяє створювати,
оновлювати та видаляти замовлення, переглядати меню
та аналізувати дохід за категоріями страв.

Робота виконана індивідуально.

## Технології

- JavaScript (Node.js 22 у Docker)
- PostgreSQL 16
- Prisma ORM 6.19.3
- Express.js
- Docker Compose
- Jest
- Supertest

## Запуск проєкту

Клонування репозиторію:

```bash
git clone https://github.com/exm1z/restaurant-coursework.git
cd restaurant-coursework
```

Запуск контейнерів:

```bash
docker compose up -d --build
```

Застосування міграцій:

```bash
docker compose exec app npx prisma migrate deploy
```

Заповнення навчальної бази демонстраційними даними:

```bash
docker compose exec app npm run seed
```

Повторний запуск seed видаляє попередні дані.

Сервер доступний за адресою http://localhost:3000.

## Тестування

Для локального запуску тестів необхідно встановити залежності:

```bash
npm ci
```

Створити файл .env:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/restaurant_coursework?schema=public"
```

Згенерувати Prisma Client:

```bash
npx prisma generate
```

Створити окрему тестову базу даних (один раз):

```bash
docker exec coursework_db psql -U postgres -d postgres -c "CREATE DATABASE restaurant_test;"
```

Застосувати міграції до тестової бази через PowerShell:

```powershell
$env:DATABASE_URL="postgresql://postgres:postgres@localhost:5433/restaurant_test?schema=public"
npx prisma migrate deploy
Remove-Item Env:DATABASE_URL
```

Запуск усіх тестів:

```bash
npm test
```

Запуск інтеграційних тестів:

```bash
npm test -- test/integration.test.js
```

Запуск модульних тестів:

```bash
npm test -- test/unit.test.js
```

Перевірка покриття:

```bash
npm run test:coverage
```

Результати тестування:

13 інтеграційних тестів.
9 модульних тестів.
Усі 22 тести пройдено успішно.
Покриття рядків бізнес-логіки: 90%.

## API

| Метод | Маршрут | Призначення |
|---|---|---|
| POST | /orders | Створення замовлення |
| PATCH | /orders/:id | Оновлення статусу |
| DELETE | /orders/:id | Видалення замовлення |
| GET | /menu?categoryId=1 | Перегляд страв |
| GET | /orders?status=COMPLETED | Перегляд замовлень |
| GET | /analytics/revenue | Аналіз доходу |

## Приклад створення замовлення

POST /orders

json
{
    "clientId": 1,
    "tableId": 1,
    "items": [
        {
            "menuItemId": 1,
            "quantity": 2
        }
    ]
}


Ідентифікатори повинні відповідати записам у базі даних.

## Структура проєкту

- prisma/ — схема бази даних, міграції та демонстраційні дані.
- src/repositories/ — операції з базою даних та SQL-запити.
- src/services/ — бізнес-логіка та валідація.
- src/app.js — маршрути API.
- src/index.js — запуск сервера.
- src/prisma.js — підключення до бази даних.
- test/ — інтеграційні та модульні тести.
- docs/ — документація проєкту.
- Dockerfile — конфігурація контейнера додатку.
- docker-compose.yml — конфігурація контейнерів.

## Документація

- [Схема бази даних](docs/schema.md)
- [SQL-запити](docs/queries.md)

## Вебінтерфейс

Для зручного використання системи реалізовано
простий інтерфейс на HTML, CSS та JavaScript.

Адреса: http://localhost:3000/ui/

Інтерфейс дозволяє переглядати меню, створювати,
оновлювати та видаляти замовлення, а також
переглядати статистику доходів.

Папка public/ містить файли вебінтерфейсу.
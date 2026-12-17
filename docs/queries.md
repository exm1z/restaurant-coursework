# SQL-запити

SQL-запити реалізовано через Prisma ORM
у файлі src/repositories/queryRepository.js.

## Запит 1. Отримання страв за категорією

Призначення: перегляд страв обраної категорії
із сортуванням за ціною та пагінацією.

```sql
SELECT
    m.id,
    m.name,
    m.price,
    c.name AS category
FROM "MenuItem" m
JOIN "Category" c ON m."categoryId" = c.id
WHERE m."categoryId" = 1
ORDER BY m.price DESC, m.id
LIMIT 10 OFFSET 0;
```

Використовуються JOIN, WHERE, ORDER BY,
LIMIT та OFFSET.

## Запит 2. Отримання замовлень за статусом

Призначення: перегляд замовлень із вибраним статусом
та інформацією про клієнта.

```sql
SELECT
    o.id,
    o."createdAt",
    o.status,
    c.name AS client
FROM "Order" o
JOIN "Client" c ON o."clientId" = c.id
WHERE o.status = 'COMPLETED'
ORDER BY o."createdAt" DESC, o.id
LIMIT 10 OFFSET 0;
```

Використовуються JOIN, WHERE, ORDER BY
та пагінація.

У програмі параметри простих запитів передаються
через Prisma без прямого склеювання SQL-рядків.

## Запит 3. Аналіз доходу за категоріями

Бізнес-питання: які категорії страв приносять
найбільший дохід ресторану?

```sql
WITH category_revenue AS (
    SELECT
        c.name AS category,
        COUNT(DISTINCT o.id)::int AS order_count,
        SUM(oi.quantity)::int AS total_quantity,
        SUM(oi.quantity * oi."unitPrice") AS revenue
    FROM "Order" o
    JOIN "OrderItem" oi ON o.id = oi."orderId"
    JOIN "MenuItem" m ON oi."menuItemId" = m.id
    JOIN "Category" c ON m."categoryId" = c.id
    WHERE o.status = 'COMPLETED'
    GROUP BY c.id, c.name
    HAVING SUM(oi.quantity * oi."unitPrice") > 0
)
SELECT *,
    DENSE_RANK() OVER (
        ORDER BY revenue DESC
    )::int AS rank
FROM category_revenue
ORDER BY revenue DESC, category;
```

## Пояснення аналітичного запиту

- JOIN об'єднує чотири пов'язані таблиці.
- WHERE відбирає лише завершені замовлення.
- COUNT визначає кількість замовлень у категорії.
- SUM обчислює кількість проданих страв та дохід.
- GROUP BY групує результати за категоріями.
- HAVING відбирає категорії з додатним доходом.
- WITH створює CTE для проміжних результатів.
- DENSE_RANK визначає рейтинг категорій за доходом.
- ORDER BY сортує категорії за спаданням доходу.

## Приклад результату аналітичного запиту

| category | order_count | total_quantity | revenue | rank |
|---|---|---|---|---|
| Основні страви | 1 | 2 | 500 | 1 |
| Напої | 1 | 2 | 120 | 2 |

Загальний дохід становить 620 грн.

Запит дозволяє визначити найбільш прибуткові
категорії страв ресторану.
# Схема бази даних

База даних системи замовлень ресторану складається
із шести пов'язаних таблиць та відповідає третій
нормальній формі (3НФ).

## ER-діаграма

```mermaid
erDiagram
    Client ||--o{ Order : places
    RestaurantTable ||--o{ Order : contains
    Category ||--o{ MenuItem : contains
    Order ||--o{ OrderItem : contains
    MenuItem ||--o{ OrderItem : includes

    Client {
        int id PK
        string name
        string phone UK
    }

    RestaurantTable {
        int id PK
        int number UK
        int capacity
    }

    Category {
        int id PK
        string name UK
    }

    MenuItem {
        int id PK
        string name
        decimal price
        int categoryId FK
    }

    Order {
        int id PK
        datetime createdAt
        string status
        int version
        int clientId FK
        int tableId FK
    }

    OrderItem {
        int id PK
        int quantity
        decimal unitPrice
        int orderId FK
        int menuItemId FK
    }
```

## Таблиця Client

Зберігає інформацію про клієнтів ресторану.

| Стовпець | Тип | Обмеження | Опис |
|---|---|---|---|
| id | SERIAL | PK | Ідентифікатор |
| name | TEXT | NOT NULL | Ім'я клієнта |
| phone | TEXT | UNIQUE, NOT NULL | Номер телефону |

Зв'язок: один клієнт може мати багато замовлень.

Індекси: первинний ключ та унікальний індекс phone.

## Таблиця RestaurantTable

Зберігає інформацію про столики ресторану.

| Стовпець | Тип | Обмеження | Опис |
|---|---|---|---|
| id | SERIAL | PK | Ідентифікатор |
| number | INTEGER | UNIQUE, CHECK > 0 | Номер столика |
| capacity | INTEGER | NOT NULL, CHECK > 0 | Кількість місць |

Зв'язок: один столик може використовуватися
в багатьох замовленнях.

Індекси: первинний ключ та унікальний індекс number.

## Таблиця Category

Зберігає категорії страв.

| Стовпець | Тип | Обмеження | Опис |
|---|---|---|---|
| id | SERIAL | PK | Ідентифікатор |
| name | TEXT | UNIQUE, NOT NULL | Назва категорії |

Зв'язок: одна категорія може містити багато страв.

Індекси: первинний ключ та унікальний індекс name.

## Таблиця MenuItem

Зберігає інформацію про страви меню.

| Стовпець | Тип | Обмеження | Опис |
|---|---|---|---|
| id | SERIAL | PK | Ідентифікатор |
| name | TEXT | NOT NULL | Назва страви |
| price | DECIMAL(10,2) | NOT NULL, CHECK > 0 | Ціна |
| categoryId | INTEGER | FK, NOT NULL | Категорія |

Зв'язки: належить одній категорії та може входити
до багатьох позицій замовлень.

Індекси: первинний ключ та індекс categoryId.

## Таблиця Order

Зберігає інформацію про замовлення.

| Стовпець | Тип | Обмеження | Опис |
|---|---|---|---|
| id | SERIAL | PK | Ідентифікатор |
| createdAt | TIMESTAMP(3) | DEFAULT CURRENT_TIMESTAMP | Дата створення |
| status | OrderStatus | DEFAULT PENDING | Статус |
| version | INTEGER | DEFAULT 0, CHECK >= 0 | Версія запису |
| clientId | INTEGER | FK, NOT NULL | Клієнт |
| tableId | INTEGER | FK, NOT NULL | Столик |

Можливі статуси: PENDING, COMPLETED, CANCELLED.

Зв'язки: замовлення належить одному клієнту,
одному столику та містить позиції замовлення.

Індекси: первинний ключ, clientId та складений
індекс status, createdAt.

## Таблиця OrderItem

Зберігає страви, які входять до замовлення.

| Стовпець | Тип | Обмеження | Опис |
|---|---|---|---|
| id | SERIAL | PK | Ідентифікатор |
| quantity | INTEGER | NOT NULL, CHECK > 0 | Кількість |
| unitPrice | DECIMAL(10,2) | NOT NULL, CHECK > 0 | Ціна на момент замовлення |
| orderId | INTEGER | FK, NOT NULL | Замовлення |
| menuItemId | INTEGER | FK, NOT NULL | Страва |

Зв'язки: кожна позиція належить одному замовленню
та відповідає одній страві.

Індекси: первинний ключ та складений унікальний
індекс orderId, menuItemId.

## Нормалізація

1НФ — усі поля містять атомарні значення.

2НФ — неключові атрибути залежать від повного ключа.

3НФ — відсутні транзитивні залежності між
неключовими атрибутами.

Клієнти, столики, категорії та страви зберігаються
в окремих таблицях, що зменшує дублювання даних.

## Індекси

- MenuItem_categoryId_idx — пошук страв за категорією.
- Order_clientId_idx — пошук замовлень клієнта.
- Order_status_createdAt_idx — фільтрація та сортування
  замовлень за статусом і датою.

## Рішення щодо дизайну

Поле unitPrice зберігає ціну страви на момент
створення замовлення, незалежно від подальших
змін ціни в меню.

Поле version використовується для оптимістичного
блокування при одночасному оновленні замовлення.

При видаленні замовлення його позиції видаляються
автоматично через ON DELETE CASCADE.

Для інших зовнішніх ключів використовується RESTRICT,
що захищає пов'язані записи від некоректного видалення.

Загальна сума замовлення не зберігається окремо,
а обчислюється на основі його позицій.
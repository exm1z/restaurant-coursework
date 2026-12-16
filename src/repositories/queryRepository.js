const prisma = require("../prisma");

function getMenuItems(categoryId, limit = 10, offset = 0) {
    return prisma.$queryRaw`
        SELECT
            m.id,
            m.name,
            m.price,
            c.name AS category
        FROM "MenuItem" m
        JOIN "Category" c ON m."categoryId" = c.id
        WHERE m."categoryId" = ${categoryId}
        ORDER BY m.price DESC, m.id
        LIMIT ${limit} OFFSET ${offset}
    `;
}

function getOrders(status, limit = 10, offset = 0) {
    return prisma.$queryRaw`
        SELECT
            o.id,
            o."createdAt",
            o.status,
            c.name AS client
        FROM "Order" o
        JOIN "Client" c ON o."clientId" = c.id
        WHERE o.status = ${status}::"OrderStatus"
        ORDER BY o."createdAt" DESC, o.id
        LIMIT ${limit} OFFSET ${offset}
    `;
}

function getRevenueByCategory() {
    return prisma.$queryRaw`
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
        ORDER BY revenue DESC, category
    `;
}
module.exports = {
    getMenuItems,
    getOrders,
    getRevenueByCategory
};
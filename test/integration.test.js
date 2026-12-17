const request = require("supertest");
const app = require("../src/app");
const prisma = require("../src/prisma");

let client;
let table;
let category;
let pizza;
let coffee;

beforeEach(async () => {
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.menuItem.deleteMany();
    await prisma.category.deleteMany();
    await prisma.restaurantTable.deleteMany();
    await prisma.client.deleteMany();

    client = await prisma.client.create({
        data: {
            name: "Іван",
            phone: "0501111111"
        }
    });
    table = await prisma.restaurantTable.create({
        data: {
            number: 1,
            capacity: 4
        }
    });
    category = await prisma.category.create({
        data: { name: "Страви та напої" }
    });
    pizza = await prisma.menuItem.create({
        data: {
            name: "Піца",
            price: 250,
            categoryId: category.id
        }
    });
    coffee = await prisma.menuItem.create({
        data: {
            name: "Кава",
            price: 60,
            categoryId: category.id
        }
    });
});

afterAll(async () => {
    await prisma.$disconnect();
});

async function createOrder() {
    return request(app)
        .post("/orders")
        .send({
            clientId: client.id,
            tableId: table.id,
            items: [
                {
                    menuItemId: pizza.id,
                    quantity: 2
                },
                {
                    menuItemId: coffee.id,
                    quantity: 1
                }
            ]
        });
}

test("Create order with items", async () => {
    const response = await createOrder();

    expect(response.status).toBe(201);
    expect(response.body.status).toBe("PENDING");
    expect(response.body.items).toHaveLength(2);
    expect(await prisma.order.count()).toBe(1);
    expect(await prisma.orderItem.count()).toBe(2);
});

test("Update order status", async () => {
    const order = await createOrder();

    const response = await request(app)
        .patch(`/orders/${order.body.id}`)
        .send({ status: "COMPLETED" });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("COMPLETED");
    expect(response.body.version).toBe(1);
});

test("Delete cancelled order", async () => {
    const order = await createOrder();

    await request(app)
        .patch(`/orders/${order.body.id}`)
        .send({ status: "CANCELLED" });

    const response = await request(app)
        .delete(`/orders/${order.body.id}`);

    expect(response.status).toBe(200);
    expect(await prisma.order.count()).toBe(0);
    expect(await prisma.orderItem.count()).toBe(0);
});

test("Get menu items", async () => {
    const response = await request(app)
        .get(`/menu?categoryId=${category.id}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(2);
    expect(response.body[0].name).toBe("Піца");
});

test("Menu pagination", async () => {
    const response = await request(app)
        .get(`/menu?categoryId=${category.id}&limit=1&offset=1`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].name).toBe("Кава");
});

test("Get orders by status", async () => {
    await createOrder();

    const response = await request(app)
        .get("/orders?status=PENDING");

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].status).toBe("PENDING");
});

test("Revenue analytics", async () => {
    const order = await createOrder();

    await request(app)
        .patch(`/orders/${order.body.id}`)
        .send({ status: "COMPLETED" });

    await createOrder();

    const response = await request(app)
        .get("/analytics/revenue");

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(Number(response.body[0].revenue)).toBe(560);
    expect(response.body[0].total_quantity).toBe(3);
    expect(response.body[0].order_count).toBe(1);
    expect(response.body[0].rank).toBe(1);
});

test("Reject empty order", async () => {
    const response = await request(app)
        .post("/orders")
        .send({
            clientId: client.id,
            tableId: table.id,
            items: []
        });

    expect(response.status).toBe(400);
    expect(await prisma.order.count()).toBe(0);
});

test("Rollback when menu item does not exist", async () => {
    const response = await request(app)
        .post("/orders")
        .send({
            clientId: client.id,
            tableId: table.id,
            items: [
                {
                    menuItemId: pizza.id,
                    quantity: 1
                },
                {
                    menuItemId: 999999,
                    quantity: 1
                }
            ]
        });

    expect(response.status).toBe(400);
    expect(await prisma.order.count()).toBe(0);
    expect(await prisma.orderItem.count()).toBe(0);
});

test("Reject duplicate menu items", async () => {
    const response = await request(app)
        .post("/orders")
        .send({
            clientId: client.id,
            tableId: table.id,
            items: [
                {
                    menuItemId: pizza.id,
                    quantity: 1
                },
                {
                    menuItemId: pizza.id,
                    quantity: 2
                }
            ]
        });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Duplicate menu item");
    expect(await prisma.order.count()).toBe(0);
    expect(await prisma.orderItem.count()).toBe(0);
});

test("Reject deletion of pending order", async () => {
    const order = await createOrder();

    const response = await request(app)
        .delete(`/orders/${order.body.id}`);

    expect(response.status).toBe(400);
    expect(await prisma.order.count()).toBe(1);
});

test("Reject repeated status update", async () => {
    const order = await createOrder();

    await request(app)
        .patch(`/orders/${order.body.id}`)
        .send({ status: "COMPLETED" });

    const response = await request(app)
        .patch(`/orders/${order.body.id}`)
        .send({ status: "CANCELLED" });

    expect(response.status).toBe(400);
});

test("Concurrent order update", async () => {
    const order = await createOrder();
    const id = order.body.id;

    const responses = await Promise.all([
        request(app)
            .patch(`/orders/${id}`)
            .send({ status: "COMPLETED" }),

        request(app)
            .patch(`/orders/${id}`)
            .send({ status: "CANCELLED" })
    ]);

    const statuses = responses
        .map(response => response.status)
        .sort();

    expect(statuses).toEqual([200, 400]);

    const updated = await prisma.order.findUnique({
        where: { id }
    });
    expect(updated.version).toBe(1);
});
const express = require("express");
const orderService = require("./services/orderService");
const queryService = require("./services/queryService");
const app = express();
const path = require("path");
const prisma = require("./prisma");

app.use(express.json());

app.use("/ui", express.static(
    path.join(__dirname, "../public")
));

app.get("/reference-data", async (req, res) => {
    try {
        const [clients, tables, categories, menuItems] =
            await Promise.all([
                prisma.client.findMany(),
                prisma.restaurantTable.findMany(),
                prisma.category.findMany(),
                prisma.menuItem.findMany()
            ]);
        res.json({
            clients,
            tables,
            categories,
            menuItems
        });
    } catch (error) {
        res.status(500).json({
            error: "Internal server error"
        });
    }
});

app.get("/", (req, res) => {
    res.json({ message: "Restaurant order system" });
});

app.post("/orders", async (req, res) => {
    try {
        const { clientId, tableId, items } = req.body;
        const order = await orderService.createOrder(
            clientId, tableId, items
        );
        res.status(201).json(order);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.patch("/orders/:id", async (req, res) => {
    try {
        const order = await orderService.updateOrderStatus(
            Number(req.params.id),
            req.body.status
        );
        res.json(order);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.delete("/orders/:id", async (req, res) => {
    try {
        await orderService.deleteOrder(
            Number(req.params.id)
        );
        res.json({ message: "Order deleted" });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.get("/menu", async (req, res) => {
    try {
        const items = await queryService.getMenuItems(
            Number(req.query.categoryId),
            Number(req.query.limit ?? 10),
            Number(req.query.offset ?? 0)
        );
        res.json(items);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.get("/orders", async (req, res) => {
    try {
        const orders = await queryService.getOrders(
            req.query.status,
            Number(req.query.limit ?? 10),
            Number(req.query.offset ?? 0)
        );
        res.json(orders);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.get("/analytics/revenue", async (req, res) => {
    try {
        const revenue = await queryService.getRevenueByCategory();
        res.json(revenue);
    } catch (error) {
        res.status(500).json({ error: "Internal server error" });
    }
});
module.exports = app;
const orderService = require("../src/services/orderService");
const queryService = require("../src/services/queryService");

test("Invalid client ID", async () => {
    await expect(
        orderService.createOrder(-1, 1, [])
    ).rejects.toThrow("Invalid client or table ID");
});

test("Invalid item quantity", async () => {
    await expect(
        orderService.createOrder(1, 1, [
            { menuItemId: 1, quantity: 0 }
        ])
    ).rejects.toThrow("Invalid order item");
});

test("Invalid order ID for update", async () => {
    await expect(
        orderService.updateOrderStatus(-1, "COMPLETED")
    ).rejects.toThrow("Invalid order ID");
});

test("Invalid order ID for deletion", async () => {
    await expect(
        orderService.deleteOrder(-1)
    ).rejects.toThrow("Invalid order ID");
});

test("Invalid order status", async () => {
    await expect(
        orderService.updateOrderStatus(1, "INVALID")
    ).rejects.toThrow("Invalid status");
});

test("Invalid category ID", async () => {
    await expect(
        queryService.getMenuItems(-1)
    ).rejects.toThrow("Invalid category ID");
});

test("Invalid pagination limit", async () => {
    await expect(
        queryService.getMenuItems(1, 0)
    ).rejects.toThrow("Invalid limit");
});

test("Invalid pagination offset", async () => {
    await expect(
        queryService.getMenuItems(1, 10, -1)
    ).rejects.toThrow("Invalid offset");
});

test("Invalid status filter", async () => {
    await expect(
        queryService.getOrders("INVALID")
    ).rejects.toThrow("Invalid status");
});
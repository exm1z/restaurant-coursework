const repository = require("../repositories/orderRepository");

function validId(id) {
    return Number.isInteger(id) && id > 0;
}

async function createOrder(clientId, tableId, items) {
    if (!validId(clientId) || !validId(tableId)) {
        throw new Error("Invalid client or table ID");
    }
    if (!Array.isArray(items) || items.length === 0) {
        throw new Error("Order must contain items");
    }
    for (const item of items) {
        if (
            !item ||
            !validId(item.menuItemId) ||
            !Number.isInteger(item.quantity) ||
            item.quantity <= 0
        ) {
            throw new Error("Invalid order item");
        }
    }

    return repository.transaction(async (tx) => {
        const client = await repository.findClient(tx, clientId);
        const table = await repository.findTable(tx, tableId);

        if (!client) {
            throw new Error("Client not found");
        }

        if (!table) {
            throw new Error("Table not found");
        }

        const order = await repository.createOrder(
            tx, clientId, tableId
        );

        for (const item of items) {
            const menuItem = await repository.findMenuItem(
                tx, item.menuItemId
            );

            if (!menuItem) {
                throw new Error("Menu item not found");
            }

            await repository.createOrderItem(tx, {
                orderId: order.id,
                menuItemId: menuItem.id,
                quantity: item.quantity,
                unitPrice: menuItem.price
            });
        }

        return repository.findOrder(tx, order.id);
    }).catch((error) => {
        if (error.code === "P2002") {
            throw new Error("Duplicate menu item");
        }

        if (error.code === "P2003") {
            throw new Error("Related record not found");
        }

        throw error;
    });
}

async function updateOrderStatus(id, status) {
    if (!validId(id)) {
        throw new Error("Invalid order ID");
    }

    if (!["COMPLETED", "CANCELLED"].includes(status)) {
        throw new Error("Invalid status");
    }

    return repository.transaction(async (tx) => {
        const order = await repository.findOrder(tx, id);

        if (!order) {
            throw new Error("Order not found");
        }

        if (order.status !== "PENDING") {
            throw new Error("Only pending orders can be updated");
        }

        const result = await repository.updateOrder(
            tx, id, order.version, status
        );

        if (result.count === 0) {
            throw new Error("Order was modified by another user");
        }

        return repository.findOrder(tx, id);
    });
}

async function deleteOrder(id) {
    if (!validId(id)) {
        throw new Error("Invalid order ID");
    }
    return repository.transaction(async (tx) => {
        const order = await repository.findOrder(tx, id);

        if (!order) {
            throw new Error("Order not found");
        }

        if (order.status !== "CANCELLED") {
            throw new Error("Only cancelled orders can be deleted");
        }

        const result = await repository.deleteOrder(
            tx, id, order.version
        );

        if (result.count === 0) {
            throw new Error("Order was modified by another user");
        }

        return order;
    });
}

module.exports = {
    createOrder,
    updateOrderStatus,
    deleteOrder
};
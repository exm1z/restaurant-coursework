const prisma = require("../prisma");
const orderDetails = {
    client: true,
    table: true,
    items: {
        include: {
            menuItem: true
        }
    }
};

function transaction(callback) {
    return prisma.$transaction(callback);
}

function findClient(db, id) {
    return db.client.findUnique({
        where: { id }
    });
}

function findTable(db, id) {
    return db.restaurantTable.findUnique({
        where: { id }
    });
}

function findMenuItem(db, id) {
    return db.menuItem.findUnique({
        where: { id }
    });
}

function createOrder(db, clientId, tableId) {
    return db.order.create({
        data: { clientId, tableId }
    });
}

function createOrderItem(db, data) {
    return db.orderItem.create({ data });
}

function findOrder(db, id) {
    return db.order.findUnique({
        where: { id },
        include: orderDetails
    });
}

function updateOrder(db, id, version, status) {
    return db.order.updateMany({
        where: { id, version },
        data: {
            status,
            version: {
                increment: 1
            }
        }
    });
}

function deleteOrder(db, id, version) {
    return db.order.deleteMany({
        where: {
            id,
            version,
            status: "CANCELLED"
        }
    });
}

module.exports = {
    transaction,
    findClient,
    findTable,
    findMenuItem,
    createOrder,
    createOrderItem,
    findOrder,
    updateOrder,
    deleteOrder
};
const repository = require("../repositories/queryRepository");

function validatePagination(limit, offset) {
    if (!Number.isInteger(limit) || limit <= 0 || limit > 100) {
        throw new Error("Invalid limit");
    }

    if (!Number.isInteger(offset) || offset < 0) {
        throw new Error("Invalid offset");
    }
}

async function getMenuItems(categoryId, limit = 10, offset = 0) {
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
        throw new Error("Invalid category ID");
    }

    validatePagination(limit, offset);

    return repository.getMenuItems(categoryId, limit, offset);
}

async function getOrders(status, limit = 10, offset = 0) {
    if (!["PENDING", "COMPLETED", "CANCELLED"].includes(status)) {
        throw new Error("Invalid status");
    }

    validatePagination(limit, offset);

    return repository.getOrders(status, limit, offset);
}

async function getRevenueByCategory() {
    return repository.getRevenueByCategory();
}
module.exports = {
    getMenuItems,
    getOrders,
    getRevenueByCategory
};
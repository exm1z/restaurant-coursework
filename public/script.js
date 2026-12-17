const $ = id => document.getElementById(id);

let menuItems = [];

const statuses = {
    PENDING: "Очікує виконання",
    COMPLETED: "Виконано",
    CANCELLED: "Скасовано"
};

async function api(url, method = "GET", data) {
    const response = await fetch(url, {
        method,
        headers: {
            "Content-Type": "application/json"
        },
        body: data ? JSON.stringify(data) : undefined
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error);
    }
    return result;
}

function fillSelect(select, data, label) {
    select.replaceChildren();

    data.forEach(item => {
        select.add(new Option(label(item), item.id));
    });
}

function addRow(id, values) {
    const row = $(id).insertRow();

    values.forEach(value => {
        row.insertCell().textContent = value;
    });
    return row;
}

async function loadData() {
    const data = await api("/reference-data");

    menuItems = data.menuItems;

    fillSelect($("category"), data.categories, c => c.name);
    fillSelect($("client"), data.clients, c => c.name);
    fillSelect($("table"), data.tables, t => `Столик ${t.number}`);

    addItem();

    await loadMenu();
    await loadOrders();
    await loadRevenue();
}

async function loadMenu() {
    const data = await api(
        `/menu?categoryId=${$("category").value}&limit=100`
    );

    $("menu").replaceChildren();

    data.forEach(item => {
        addRow("menu", [
            item.name,
            item.category,
            `${item.price} грн`
        ]);
    });
}

function addItem() {
    const row = document.createElement("div");
    row.className = "item";

    const select = document.createElement("select");

    fillSelect(select, menuItems,
        item => `${item.name} — ${item.price} грн`
    );

    const quantity = document.createElement("input");
    quantity.type = "number";
    quantity.min = 1;
    quantity.value = 1;

    const remove = document.createElement("button");
    remove.textContent = "Прибрати";
    remove.className = "danger";
    remove.onclick = () => row.remove();

    row.append(select, quantity, remove);
    $("items").append(row);
}

async function createOrder() {
    const items = Array.from(
        document.querySelectorAll(".item")
    ).map(row => ({
        menuItemId: Number(row.querySelector("select").value),
        quantity: Number(row.querySelector("input").value)
    }));

    await api("/orders", "POST", {
        clientId: Number($("client").value),
        tableId: Number($("table").value),
        items
    });

    alert("Замовлення створено");

    $("items").replaceChildren();
    addItem();

    $("status").value = "PENDING";

    await loadOrders();
}

async function loadOrders() {
    const data = await api(
        `/orders?status=${$("status").value}&limit=100`
    );

    $("orders").replaceChildren();

    data.forEach(order => {
        const row = addRow("orders", [
            order.id,
            order.client,
            new Date(order.createdAt).toLocaleString("uk-UA"),
            statuses[order.status]
        ]);

        const cell = row.insertCell();

        if (order.status === "PENDING") {
            addButton(cell, "Завершити", () =>
                updateOrder(order.id, "COMPLETED")
            );

            addButton(cell, "Скасувати", () =>
                updateOrder(order.id, "CANCELLED"), true
            );
        }
        if (order.status === "CANCELLED") {
            addButton(cell, "Видалити", () =>
                deleteOrder(order.id), true
            );
        }
    });
}

function addButton(cell, name, action, danger = false) {
    const button = document.createElement("button");

    button.textContent = name;
    if (danger) {
        button.className = "danger";
    }
    button.onclick = () => run(action);
    cell.append(button);
}

async function updateOrder(id, status) {
    await api(`/orders/${id}`, "PATCH", { status });
    await loadOrders();
    await loadRevenue();
}

async function deleteOrder(id) {
    if (!confirm("Видалити замовлення?")) return;

    await api(`/orders/${id}`, "DELETE");
    await loadOrders();
}

async function loadRevenue() {
    const data = await api("/analytics/revenue");

    $("revenue").replaceChildren();

    let total = 0;

    data.forEach(item => {
        total += Number(item.revenue);
        addRow("revenue", [
            item.category,
            item.order_count,
            item.total_quantity,
            `${item.revenue} грн`
        ]);
    });
    $("total").textContent =
        `Загальний дохід: ${total.toFixed(2)} грн`;
}

async function run(action) {
    try {
        await action();
    } catch (error) {
        alert(error.message);
    }
}

$("loadMenu").onclick = () => run(loadMenu);
$("addItem").onclick = addItem;
$("createOrder").onclick = () => run(createOrder);
$("loadOrders").onclick = () => run(loadOrders);
$("loadRevenue").onclick = () => run(loadRevenue);

run(loadData);
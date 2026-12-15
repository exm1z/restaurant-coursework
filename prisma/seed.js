const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
    await prisma.$transaction(async (tx) => {
        await tx.orderItem.deleteMany();
        await tx.order.deleteMany();
        await tx.menuItem.deleteMany();
        await tx.category.deleteMany();
        await tx.restaurantTable.deleteMany();
        await tx.client.deleteMany();

        const client1 = await tx.client.create({
            data: {
                name: "Іван",
                phone: "0501111111"
            }
        });
        const client2 = await tx.client.create({
            data: {
                name: "Олена",
                phone: "0502222222"
            }
        });
        const table1 = await tx.restaurantTable.create({
            data: {
                number: 1,
                capacity: 4
            }
        });
        const table2 = await tx.restaurantTable.create({
            data: {
                number: 2,
                capacity: 2
            }
        });
        const food = await tx.category.create({
            data: { name: "Основні страви" }
        });
        const drinks = await tx.category.create({
            data: { name: "Напої" }
        });
        const pizza = await tx.menuItem.create({
            data: {
                name: "Піца",
                price: 250,
                categoryId: food.id
            }
        });
        const pasta = await tx.menuItem.create({
            data: {
                name: "Паста",
                price: 180,
                categoryId: food.id
            }
        });
        const coffee = await tx.menuItem.create({
            data: {
                name: "Кава",
                price: 60,
                categoryId: drinks.id
            }
        });
        const tea = await tx.menuItem.create({
            data: {
                name: "Чай",
                price: 40,
                categoryId: drinks.id
            }
        });

        await tx.order.create({
            data: {
                clientId: client1.id,
                tableId: table1.id,
                status: "COMPLETED",
                items: {
                    create: [
                        {
                            menuItemId: pizza.id,
                            quantity: 2,
                            unitPrice: pizza.price
                        },
                        {
                            menuItemId: coffee.id,
                            quantity: 2,
                            unitPrice: coffee.price
                        }
                    ]
                }
            }
        });

        await tx.order.create({
            data: {
                clientId: client2.id,
                tableId: table2.id,
                status: "PENDING",
                items: {
                    create: [
                        {
                            menuItemId: pasta.id,
                            quantity: 1,
                            unitPrice: pasta.price
                        },
                        {
                            menuItemId: tea.id,
                            quantity: 1,
                            unitPrice: tea.price
                        }
                    ]
                }
            }
        });
        await tx.order.create({
            data: {
                clientId: client1.id,
                tableId: table1.id,
                status: "CANCELLED",
                items: {
                    create: [
                        {
                            menuItemId: coffee.id,
                            quantity: 1,
                            unitPrice: coffee.price
                        }
                    ]
                }
            }
        });
    });

    console.log("Seed completed successfully");
}

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
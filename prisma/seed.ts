import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database...');

    // 1. Create Admins and Users
    const admin = await prisma.user.upsert({
        where: { email: 'admin@example.com' },
        update: {},
        create: {
            email: 'admin@example.com',
            firstName: 'Super',
            lastName: 'Admin',
            role: 'SUPERADMIN',
        },
    });

    // 2. Create Warehouse
    const warehouse = await prisma.warehouse.create({
        data: {
            name: 'Yerevan Main Warehouse',
            address: '123 Erebuni St, Yerevan',
        },
    });

    // 3. Create Categories & Translations
    const shoesCategory = await prisma.category.create({
        data: {
            slug: 'shoes',
            translations: {
                create: [
                    { locale: 'en', name: 'Shoes' },
                    { locale: 'ru', name: 'Обувь' },
                    { locale: 'hy', name: 'Կոշիկներ' },
                ],
            },
            children: {
                create: [
                    {
                        slug: 'sneakers',
                        translations: {
                            create: [
                                { locale: 'en', name: 'Sneakers' },
                                { locale: 'ru', name: 'Кроссовки' },
                                { locale: 'hy', name: 'Սպորտային կոշիկներ' },
                            ],
                        },
                    },
                ],
            },
        },
        include: { children: true },
    });

    const sneakersCategory = shoesCategory.children[0];

    // 4. Create Brand
    const nike = await prisma.brand.create({
        data: {
            name: 'Nike',
            slug: 'nike',
        },
    });

    // 5. Create EAV Attributes & Translations
    const sizeAttribute = await prisma.attribute.create({
        data: {
            translations: {
                create: [
                    { locale: 'en', name: 'Size' },
                    { locale: 'ru', name: 'Размер' },
                    { locale: 'hy', name: 'Չափ' },
                ],
            },
            values: {
                create: [
                    {
                        translations: {
                            create: [
                                { locale: 'en', value: '42' },
                                { locale: 'ru', value: '42' },
                                { locale: 'hy', value: '42' },
                            ],
                        },
                    },
                    {
                        translations: {
                            create: [
                                { locale: 'en', value: '43' },
                                { locale: 'ru', value: '43' },
                                { locale: 'hy', value: '43' },
                            ],
                        },
                    },
                ],
            },
        },
        include: { values: true },
    });

    const colorAttribute = await prisma.attribute.create({
        data: {
            translations: {
                create: [
                    { locale: 'en', name: 'Color' },
                    { locale: 'ru', name: 'Цвет' },
                    { locale: 'hy', name: 'Գույն' },
                ],
            },
            values: {
                create: [
                    {
                        translations: {
                            create: [
                                { locale: 'en', value: 'Black' },
                                { locale: 'ru', value: 'Черный' },
                                { locale: 'hy', value: 'Սև' },
                            ],
                        },
                    },
                    {
                        translations: {
                            create: [
                                { locale: 'en', value: 'White' },
                                { locale: 'ru', value: 'Белый' },
                                { locale: 'hy', value: 'Սպիտակ' },
                            ],
                        },
                    },
                ],
            },
        },
        include: { values: true },
    });

    // 6. Create Product
    const product = await prisma.product.create({
        data: {
            slug: 'nike-air-max',
            brandId: nike.id,
            categoryId: sneakersCategory.id,
            status: 'ACTIVE',
            translations: {
                create: [
                    {
                        locale: 'en',
                        name: 'Nike Air Max',
                        description: 'Classic running shoes.',
                    },
                    {
                        locale: 'hy',
                        name: 'Nike Air Max',
                        description: 'Դասական սպորտային կոշիկներ:',
                    },
                    {
                        locale: 'ru',
                        name: 'Nike Air Max',
                        description: 'Классические беговые кроссовки.',
                    },
                ],
            },
        },
    });

    // 7. Create Variants, Link Attributes, and Stock
    const size42 = sizeAttribute.values[0];
    const colorBlack = colorAttribute.values[0];

    await prisma.productVariant.create({
        data: {
            productId: product.id,
            sku: 'AMX-BLK-42',
            price: 120.0,
            attributeValues: {
                create: [
                    { attributeValueId: size42.id },
                    { attributeValueId: colorBlack.id },
                ],
            },
            warehouseStocks: {
                create: [
                    {
                        warehouseId: warehouse.id,
                        quantity: 10,
                    },
                ],
            },
            inventoryLogs: {
                create: [
                    {
                        warehouseId: warehouse.id,
                        changeAmount: 10,
                        reason: 'INITIAL_SEED',
                    },
                ],
            },
        },
    });

    console.log('Seeding complete! 🌱');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

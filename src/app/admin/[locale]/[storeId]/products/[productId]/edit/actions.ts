'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { ProductStatus, TaxClass, MeasurementUnit } from '@prisma/client';

export async function updateProductAction(formData: FormData) {
    const storeId = formData.get('storeId') as string;
    const locale = formData.get('locale') as string;
    const productId = formData.get('productId') as string;

    // Core payload
    const name = formData.get('name') as string;
    const description = (formData.get('description') as string) || '';
    const categoryId = formData.get('categoryId') as string;
    const status = (formData.get('status') as ProductStatus) || 'DRAFT';

    // Arrays
    const imagesRaw = formData.get('imagesRaw') as string;
    const bulkRulesRaw = formData.get('bulkRulesRaw') as string;

    // Financials
    const priceStr = formData.get('price') as string;
    const costPriceStr = formData.get('costPrice') as string;
    const discountPriceStr = formData.get('discountPrice') as string;
    const taxClass = (formData.get('taxClass') as TaxClass) || 'STANDARD';
    const promoStartDate = formData.get('promoStartDate') as string;
    const promoEndDate = formData.get('promoEndDate') as string;

    // Inventory
    const skuRaw = formData.get('sku') as string;
    const barcode = formData.get('barcode') as string;
    const stockQuantityStr = formData.get('stockQuantity') as string;
    const lowStockThresholdStr = formData.get('lowStockThreshold') as string;
    const unit = (formData.get('unit') as MeasurementUnit) || 'PIECE';

    if (!productId || !name || !priceStr || !storeId || !categoryId) {
        throw new Error('Required fields missing.');
    }

    const price = parseFloat(priceStr);
    const costPrice = costPriceStr ? parseFloat(costPriceStr) : null;
    const discountPrice = discountPriceStr ? parseFloat(discountPriceStr) : null;
    const stockQuantity = stockQuantityStr ? parseInt(stockQuantityStr) : 0;
    const lowStockThreshold = lowStockThresholdStr ? parseInt(lowStockThresholdStr) : 5;

    let images: string[] = [];
    let bulkRules: any[] = [];
    try {
        if (imagesRaw) images = JSON.parse(imagesRaw);
        if (bulkRulesRaw) bulkRules = JSON.parse(bulkRulesRaw);
    } catch (e) {
        console.error("Failed to parse JSON arrays", e);
    }

    const existing = await prisma.product.findUnique({
        where: { id: productId },
        include: { variants: true }
    });

    if (!existing || existing.storeId !== storeId) {
        throw new Error('Product not found or access denied.');
    }

    // Start transaction to clean relation arrays and recreate
    await prisma.$transaction(async (tx) => {
        // Drop existing images
        await tx.productImage.deleteMany({ where: { productId } });

        // Drop existing bulk rules if variant exists
        if (existing.variants.length > 0) {
            await tx.bulkPricingRule.deleteMany({
                where: { variantId: existing.variants[0].id }
            });
        }

        // Update Product 
        await tx.product.update({
            where: { id: productId },
            data: {
                categoryId,
                barcode: barcode || null,
                status,
                unit,
                images: {
                    create: images.map((url, index) => ({ url, position: index }))
                },
                translations: {
                    upsert: {
                        where: { productId_locale: { productId, locale } },
                        create: { locale, name, description },
                        update: { name, description }
                    }
                }
            }
        });

        // Update first variant
        if (existing.variants.length > 0) {
            const variantId = existing.variants[0].id;
            await tx.productVariant.update({
                where: { id: variantId },
                data: {
                    sku: skuRaw || existing.variants[0].sku,
                    price,
                    costPrice,
                    discountPrice,
                    taxClass,
                    promoStartDate: promoStartDate ? new Date(promoStartDate) : null,
                    promoEndDate: promoEndDate ? new Date(promoEndDate) : null,
                    stockQuantity,
                    lowStockThreshold,
                    bulkPricingRules: {
                        create: bulkRules.map((rule) => ({
                            minQuantity: parseInt(rule.minQuantity) || 1,
                            price: parseFloat(rule.price) || 0,
                            label: rule.label || null,
                            unit: unit
                        }))
                    }
                }
            });
        }
    });

    const productsPath = `/${locale}/admin/${storeId}/products`;
    revalidatePath(productsPath);
    redirect(productsPath);
}

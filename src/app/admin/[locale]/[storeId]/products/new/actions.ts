'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { ProductStatus, TaxClass, MeasurementUnit } from '@prisma/client';

export async function createProductAction(formData: FormData) {
    const storeId = formData.get('storeId') as string;
    const locale = formData.get('locale') as string;

    // Core payload
    const name = formData.get('name') as string;
    const description = (formData.get('description') as string) || '';
    const categoryId = formData.get('categoryId') as string;
    const status = (formData.get('status') as ProductStatus) || 'DRAFT';

    // Arrays
    const imagesRaw = formData.get('imagesRaw') as string;
    const bulkRulesRaw = formData.get('bulkRulesRaw') as string;
    const attributesRaw = formData.get('attributesRaw') as string;
    const variantsRaw = formData.get('variantsRaw') as string;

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

    if (!name || (!priceStr && !variantsRaw) || !storeId || !categoryId) {
        throw new Error('Required fields missing.');
    }

    // Parse numeric fields safely
    const basePrice = priceStr ? parseFloat(priceStr) : 0;
    const costPrice = costPriceStr ? parseFloat(costPriceStr) : null;
    const discountPrice = discountPriceStr ? parseFloat(discountPriceStr) : null;
    const baseStockQuantity = stockQuantityStr ? parseInt(stockQuantityStr) : 0;
    const lowStockThreshold = lowStockThresholdStr ? parseInt(lowStockThresholdStr) : 5;

    // Slug generation algorithm
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Date.now().toString().slice(-4);
    const baseSku = skuRaw || (slug + '-sku');

    // Parse Arrays
    const translationsRaw = formData.get('translationsRaw') as string;
    let images: string[] = [];
    let bulkRules: any[] = [];
    let attributes: any[] = [];
    let generatedVariants: any[] = [];
    let allTranslations: { locale: string; name: string; description: string }[] = [];

    try {
        if (imagesRaw) images = JSON.parse(imagesRaw);
        if (bulkRulesRaw) bulkRules = JSON.parse(bulkRulesRaw);
        if (attributesRaw) attributes = JSON.parse(attributesRaw);
        if (variantsRaw) generatedVariants = JSON.parse(variantsRaw);
        if (translationsRaw) allTranslations = JSON.parse(translationsRaw);
    } catch (e) {
        console.error("Failed to parse JSON arrays", e);
    }

    // Ensure we always have all 3 locales, falling back to EN
    const enTranslation = allTranslations.find(t => t.locale === 'en') || { locale: 'en', name, description };
    const normalizedTranslations = ['en', 'ru', 'hy'].map(loc => {
        const found = allTranslations.find(t => t.locale === loc);
        return {
            locale: loc,
            name: found?.name?.trim() || enTranslation.name,
            description: found?.description?.trim() || enTranslation.description || '',
        };
    });

    await prisma.$transaction(async (tx) => {
        const resolvedValues: Record<string, string> = {};

        // 1. Resolve Attributes and AttributeValues (EAV Pattern)
        const validAttributes = attributes.filter(a => a.name.trim() && a.values.length > 0);

        for (const attr of validAttributes) {
            let dbAttr = await tx.attribute.findFirst({
                where: { storeId, translations: { some: { locale, name: attr.name } } }
            });
            if (!dbAttr) {
                dbAttr = await tx.attribute.create({
                    data: {
                        storeId,
                        translations: { create: { locale, name: attr.name } }
                    }
                });
            }

            for (const valName of attr.values) {
                let dbVal = await tx.attributeValue.findFirst({
                    where: { attributeId: dbAttr.id, translations: { some: { locale, value: valName } } }
                });
                if (!dbVal) {
                    dbVal = await tx.attributeValue.create({
                        data: {
                            attributeId: dbAttr.id,
                            translations: { create: { locale, value: valName } }
                        }
                    });
                }
                resolvedValues[`${attr.name}-${valName}`] = dbVal.id;
            }
        }

        // 2. Map Variants
        let prismaVariantsInput: any[] = [];

        if (generatedVariants.length > 0 && validAttributes.length > 0) {
            // Complex Product with Variations
            prismaVariantsInput = generatedVariants.map(v => {
                const attributeValueIds = Object.entries(v.options).map(([k, val]) => resolvedValues[`${k}-${val}`]);
                return {
                    sku: v.sku || baseSku,
                    price: parseFloat(v.price) || basePrice,
                    costPrice,
                    discountPrice,
                    taxClass,
                    promoStartDate: promoStartDate ? new Date(promoStartDate) : null,
                    promoEndDate: promoEndDate ? new Date(promoEndDate) : null,
                    stockQuantity: parseInt(v.stock) || 0,
                    lowStockThreshold,
                    attributeValues: {
                        create: attributeValueIds.map(id => ({ attributeValueId: id }))
                    },
                    bulkPricingRules: {
                        create: bulkRules.map((rule) => ({
                            minQuantity: parseInt(rule.minQuantity) || 1,
                            price: parseFloat(rule.price) || 0,
                            label: rule.label || null,
                            unit: unit
                        }))
                    }
                };
            });
        } else {
            // Simple Product (No variations)
            prismaVariantsInput = [{
                sku: baseSku,
                price: basePrice,
                costPrice,
                discountPrice,
                taxClass,
                promoStartDate: promoStartDate ? new Date(promoStartDate) : null,
                promoEndDate: promoEndDate ? new Date(promoEndDate) : null,
                stockQuantity: baseStockQuantity,
                lowStockThreshold,
                bulkPricingRules: {
                    create: bulkRules.map((rule) => ({
                        minQuantity: parseInt(rule.minQuantity) || 1,
                        price: parseFloat(rule.price) || 0,
                        label: rule.label || null,
                        unit: unit
                    }))
                }
            }];
        }

        // 3. Create Product with all Relations
        await tx.product.create({
            data: {
                storeId,
                slug,
                barcode: barcode || null,
                categoryId,
                status,
                unit,
                images: {
                    create: images.map((url, index) => ({
                        url,
                        position: index
                    }))
                },
                translations: {
                    create: normalizedTranslations
                },
                variants: {
                    create: prismaVariantsInput
                }
            }
        });
    });

    const productsPath = `/${locale}/admin/${storeId}/products`;
    revalidatePath(productsPath);
    redirect(productsPath);
}

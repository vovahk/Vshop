import { setRequestLocale } from 'next-intl/server';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { ProductForm } from '../../new/ProductForm';
import { updateProductAction } from './actions';

export default async function EditProductPage({ params }: { params: Promise<{ locale: string; storeId: string; productId: string }> }) {
    const { locale, storeId, productId } = await params;
    setRequestLocale(locale);

    // Fetch the product with its translations, variants, and images
    const product = await prisma.product.findUnique({
        where: {
            id: productId,
            storeId: storeId
        },
        include: {
            translations: true, // Fetch ALL locales for the tab UI
            variants: {
                take: 1,
                include: {
                    bulkPricingRules: true
                }
            },
            images: {
                orderBy: { position: 'asc' }
            }
        }
    });

    if (!product) {
        return notFound();
    }

    // Fetch categories for this store
    const categories = await prisma.category.findMany({
        where: { storeId },
        include: {
            translations: {
                where: { locale }
            }
        }
    });

    const variant = product.variants[0];

    const enTr = product.translations.find(t => t.locale === 'en') || product.translations[0];

    const initialData = {
        name: enTr?.name || product.slug,
        description: enTr?.description || '',
        allTranslations: product.translations,
        categoryId: product.categoryId,
        unit: product.unit,
        status: product.status,
        barcode: product.barcode || '',
        images: product.images.map(img => img.url),

        // Variant specific
        sku: variant?.sku || '',
        price: variant?.price?.toString() || '',
        costPrice: variant?.costPrice?.toString() || '',
        discountPrice: variant?.discountPrice?.toString() || '',
        taxClass: variant?.taxClass || 'STANDARD',
        promoStartDate: variant?.promoStartDate || null,
        promoEndDate: variant?.promoEndDate || null,
        stockQuantity: variant?.stockQuantity?.toString() || '0',
        lowStockThreshold: variant?.lowStockThreshold?.toString() || '5',
        bulkPricingRules: variant?.bulkPricingRules?.map(rule => ({
            minQuantity: rule.minQuantity,
            price: rule.price.toString(),
            label: rule.label || '',
        })) || []
    };

    return (
        <ProductForm
            storeId={storeId}
            locale={locale}
            categories={categories}
            productId={productId}
            initialData={initialData}
            action={updateProductAction}
            title={`Edit "${initialData.name}"`}
        />
    );
}

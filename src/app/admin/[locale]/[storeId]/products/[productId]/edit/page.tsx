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
            storeId: storeId // Ensure security by checking storeId
        },
        include: {
            translations: {
                where: { locale }
            },
            variants: {
                take: 1, // For now, we only handle simple products (1 variant)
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

    const initialData = {
        name: product.translations[0]?.name || product.slug,
        description: product.translations[0]?.description || '',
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
        <div className="p-8 max-w-4xl mx-auto">
            <header className="mb-8">
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    <Link href={`/${locale}/admin/${storeId}/products`} className="hover:text-foreground transition-colors">Products</Link>
                    <span>/</span>
                    <span className="text-foreground">Edit Product</span>
                </div>
                <h1 className="text-3xl font-bold text-foreground tracking-tight">Edit "{initialData.name}"</h1>
            </header>

            <ProductForm
                storeId={storeId}
                locale={locale}
                categories={categories}
                productId={productId}
                initialData={initialData}
                action={updateProductAction}
            />
        </div>
    );
}

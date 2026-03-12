import { setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ProductForm } from './ProductForm';
import { createProductAction } from './actions';

import { prisma } from '@/lib/prisma';

export default async function NewProductPage({ params }: { params: Promise<{ locale: string; storeId: string }> }) {
    const { locale, storeId } = await params;
    setRequestLocale(locale);

    // Fetch categories for this store
    const categories = await prisma.category.findMany({
        where: { storeId },
        include: {
            translations: {
                where: { locale }
            }
        }
    });

    return (
        <ProductForm
            storeId={storeId}
            locale={locale}
            categories={categories}
            action={createProductAction}
            title="Create New Product"
        />
    );
}

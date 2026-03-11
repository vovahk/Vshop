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
        <div className="p-8 max-w-4xl mx-auto">
            <header className="mb-8">
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    <Link href={`/${locale}/admin/${storeId}/products`} className="hover:text-foreground transition-colors">Products</Link>
                    <span>/</span>
                    <span className="text-foreground">New Product</span>
                </div>
                <h1 className="text-3xl font-bold text-foreground tracking-tight">Create New Product</h1>
            </header>

            <ProductForm
                storeId={storeId}
                locale={locale}
                categories={categories}
                action={createProductAction}
            />
        </div>
    );
}

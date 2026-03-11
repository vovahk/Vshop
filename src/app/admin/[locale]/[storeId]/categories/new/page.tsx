import { setRequestLocale } from 'next-intl/server';
import { prisma } from '@/lib/prisma';
import { CategoryForm } from './CategoryForm';

export default async function NewCategoryPage({
    params,
    searchParams
}: {
    params: Promise<{ locale: string; storeId: string }>;
    searchParams: Promise<{ parentId?: string }>;
}) {
    const { locale, storeId } = await params;
    const { parentId } = await searchParams;
    setRequestLocale(locale);

    // Fetch existing categories to allow selecting a parent category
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
            <CategoryForm
                storeId={storeId}
                locale={locale}
                categories={categories}
                initialParentId={parentId}
            />
        </div>
    );
}

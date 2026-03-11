'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createCategoryAction(formData: FormData) {
    const name = formData.get('name') as string;
    const description = (formData.get('description') as string) || '';
    const parentId = formData.get('parentId') as string | null;
    const storeId = formData.get('storeId') as string;
    const locale = formData.get('locale') as string;

    if (!name || !storeId) {
        throw new Error('Required fields missing.');
    }

    // Slug generation algorithm (basic)
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Date.now().toString().slice(-4);

    await prisma.category.create({
        data: {
            storeId,
            slug,
            parentId: parentId ? parentId : null,
            translations: {
                create: {
                    locale,
                    name,
                    metaDescription: description
                }
            }
        }
    });

    const categoriesPath = `/${locale}/admin/${storeId}/categories`;
    revalidatePath(categoriesPath);
    redirect(categoriesPath);
}

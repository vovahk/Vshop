'use server';

import { prisma } from '@/lib/prisma';

export async function createInlineCategoryAction({
    storeId,
    locale,
    name
}: {
    storeId: string;
    locale: string;
    name: string;
}) {
    if (!name || !storeId || !locale) {
        throw new Error('Missing required fields for inline category creation.');
    }

    const slug = name.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '') + '-' + Date.now().toString().slice(-4);

    const category = await prisma.category.create({
        data: {
            storeId,
            slug,
            translations: {
                create: {
                    locale,
                    name,
                }
            }
        },
        include: {
            translations: true
        }
    });

    return {
        id: category.id,
        slug: category.slug,
        name: category.translations.find(t => t.locale === locale)?.name || slug
    };
}

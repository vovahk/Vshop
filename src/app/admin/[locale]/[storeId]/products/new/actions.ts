'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createProductAction(formData: FormData) {
    const name = formData.get('name') as string;
    const description = (formData.get('description') as string) || '';
    const priceStr = formData.get('price') as string;
    const storeId = formData.get('storeId') as string;
    const locale = formData.get('locale') as string;
    const categoryId = formData.get('categoryId') as string;
    // @ts-ignore
    const unit = (formData.get('unit') as 'PIECE') || 'PIECE';
    const imagesRaw = formData.get('imagesRaw') as string;
    let images: string[] = [];
    try {
        if (imagesRaw) {
            images = JSON.parse(imagesRaw);
        }
    } catch (e) {
        console.error("Failed to parse images", e);
    }

    if (!name || !priceStr || !storeId || !categoryId) {
        throw new Error('Required fields missing.');
    }

    const price = parseFloat(priceStr);

    // Slug generation algorithm (basic)
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Date.now().toString().slice(-4);

    // Ensure a category was selected
    if (!categoryId) {
        throw new Error('Please select a category.');
    }

    // Insert Product belonging to Tenant
    await prisma.product.create({
        data: {
            storeId,
            slug,
            categoryId,
            status: 'ACTIVE',
            unit,
            images: {
                create: images.map((url, index) => ({
                    url,
                    position: index
                }))
            },
            translations: {
                create: {
                    locale,
                    name,
                    description
                }
            },
            variants: {
                create: {
                    sku: slug + '-sku',
                    price
                }
            }
        }
    });

    const productsPath = `/${locale}/admin/${storeId}/products`;
    revalidatePath(productsPath);
    redirect(productsPath);
}

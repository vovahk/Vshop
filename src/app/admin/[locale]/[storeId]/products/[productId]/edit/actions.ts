'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function updateProductAction(formData: FormData) {
    const productId = formData.get('productId') as string;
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

    if (!productId || !name || !priceStr || !storeId || !categoryId) {
        throw new Error('Required fields missing.');
    }

    const price = parseFloat(priceStr);

    // Get existing product to ensure it belongs to the store
    const existing = await prisma.product.findUnique({
        where: { id: productId },
        include: { variants: true }
    });

    if (!existing || existing.storeId !== storeId) {
        throw new Error('Product not found or access denied.');
    }

    // Delete existing images so we can recreate them in the new order
    await prisma.productImage.deleteMany({
        where: { productId }
    });

    // Update Product and its relations
    await prisma.product.update({
        where: { id: productId },
        data: {
            categoryId,
            unit,
            // Re-create images in the correct order
            images: {
                create: images.map((url, index) => ({
                    url,
                    position: index
                }))
            },
            translations: {
                upsert: {
                    where: {
                        productId_locale: {
                            productId,
                            locale
                        }
                    },
                    create: {
                        locale,
                        name,
                        description
                    },
                    update: {
                        name,
                        description
                    }
                }
            }
        }
    });

    // Update the first variant's price
    if (existing.variants.length > 0) {
        await prisma.productVariant.update({
            where: { id: existing.variants[0].id },
            data: { price }
        });
    }

    const productsPath = `/${locale}/admin/${storeId}/products`;
    revalidatePath(productsPath);
    redirect(productsPath);
}

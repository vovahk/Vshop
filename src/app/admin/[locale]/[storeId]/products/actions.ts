'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function archiveProductAction(storeId: string, productId: string) {
    if (!storeId || !productId) throw new Error("Missing required fields");

    // Verify ownership and update
    const product = await prisma.product.findUnique({
        where: { id: productId }
    });

    if (!product || product.storeId !== storeId) {
        throw new Error("Product not found or access denied");
    }

    await prisma.product.update({
        where: { id: productId },
        data: { status: 'ARCHIVED' }
    });

    revalidatePath(`/[locale]/admin/${storeId}/products`, 'page');
}

export async function restoreProductAction(storeId: string, productId: string) {
    if (!storeId || !productId) throw new Error("Missing required fields");

    const product = await prisma.product.findUnique({
        where: { id: productId }
    });

    if (!product || product.storeId !== storeId) {
        throw new Error("Product not found or access denied");
    }

    // Restore to DRAFT by default so it can be reviewed before going ACTIVE
    await prisma.product.update({
        where: { id: productId },
        data: { status: 'DRAFT' }
    });

    revalidatePath(`/[locale]/admin/${storeId}/products`, 'page');
}

export async function deleteProductAction(storeId: string, productId: string) {
    if (!storeId || !productId) throw new Error("Missing required fields");

    // Verify ownership before delete
    const product = await prisma.product.findUnique({
        where: { id: productId }
    });

    if (!product || product.storeId !== storeId) {
        throw new Error("Product not found or access denied");
    }

    // Prisma Cascade delete will handle related variants, images, and translations
    await prisma.product.delete({
        where: { id: productId }
    });

    revalidatePath(`/[locale]/admin/${storeId}/products`, 'page');
}

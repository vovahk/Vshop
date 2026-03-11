'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createStore(formData: FormData) {
    const locale = formData.get('locale') as string;
    const name = formData.get('name') as string;
    const subdomain = formData.get('subdomain') as string;
    const domain = formData.get('domain') as string;

    if (!name) {
        throw new Error('Store name is required');
    }

    try {
        const store = await prisma.store.create({
            data: {
                name,
                subdomain: subdomain || null,
                domain: domain || null,
            }
        });

        // We could assign the current superadmin as the owner of this store automatically here
        // but for now, we just create the tenant.
    } catch (e: any) {
        console.error('Failed to create store:', e);
        throw new Error('Failed to create store. The subdomain or domain might already be taken.');
    }

    revalidatePath(`/${locale}/platform-admin/stores`);
    redirect(`/${locale}/platform-admin/stores`);
}

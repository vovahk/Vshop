import { prisma } from './prisma';
import { cache } from 'react';

export const resolveStore = cache(async (domainParam: string) => {
    // domainParam comes from Next.js dynamic routing `[domain]` folder
    // e.g., "shop1.localhost", "mycustomdomain.com"

    // Decode URI component just in case
    const decodedDomain = decodeURIComponent(domainParam);

    let store;

    // Is it a subdomain of our base domains? (e.g. .localhost, .vshop.com)
    if (decodedDomain.endsWith('.localhost') || decodedDomain.endsWith('.vshop.com')) {
        const subdomain = decodedDomain.split('.')[0];
        store = await prisma.store.findUnique({ where: { subdomain } });
    } else if (decodedDomain === 'localhost') {
        // Local development: fallback to the first store found if none matched explicitly
        store = await prisma.store.findFirst();
    } else {
        // It's a custom domain mapping
        store = await prisma.store.findUnique({ where: { domain: decodedDomain } });
    }

    return store;
});

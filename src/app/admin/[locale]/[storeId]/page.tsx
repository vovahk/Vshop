import { setRequestLocale } from 'next-intl/server';
import { prisma } from '@/lib/prisma';

export default async function StoreDashboard({ params }: { params: Promise<{ locale: string; storeId: string }> }) {
    const { locale, storeId } = await params;
    setRequestLocale(locale);

    // Example of Multi-Tenant Scoped Queries!
    // We MUST ALWAYS append `where: { storeId }` to every query to guarantee data isolation
    const [productCount, orderCount] = await Promise.all([
        prisma.product.count({ where: { storeId } }),
        prisma.order.count({ where: { storeId } })
    ]);

    return (
        <div className="p-8">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-foreground tracking-tight">Store Overview</h1>
                <p className="text-muted-foreground mt-2">At-a-glance metrics for your e-commerce operations.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-card border border-border rounded-xl p-8 transition-colors relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <h3 className="text-muted-foreground text-sm font-medium mb-1 relative z-10">Total Products</h3>
                    <p className="text-5xl font-semibold text-foreground tracking-tight relative z-10">{productCount}</p>
                </div>

                <div className="bg-card border border-border rounded-xl p-8 transition-colors relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <h3 className="text-muted-foreground text-sm font-medium mb-1 relative z-10">Total Orders</h3>
                    <p className="text-5xl font-semibold text-foreground tracking-tight relative z-10">{orderCount}</p>
                </div>
            </div>

        </div>
    );
}

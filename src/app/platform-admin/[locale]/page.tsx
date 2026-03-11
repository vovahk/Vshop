import { setRequestLocale } from 'next-intl/server';
import { prisma } from '@/lib/prisma';

export default async function PlatformAdminDashboard({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    setRequestLocale(locale);

    // Fetch some basic stats for the dashboard
    const [storeCount, userCount] = await Promise.all([
        prisma.store.count(),
        prisma.user.count()
    ]);

    return (
        <div className="p-8">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-foreground tracking-tight">Platform Overview</h1>
                <p className="text-muted-foreground mt-2">Manage the entire VShop SaaS ecosystem.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                    <h3 className="text-muted-foreground text-sm font-medium mb-1">Total Active Stores</h3>
                    <p className="text-4xl font-semibold text-foreground">{storeCount}</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                    <h3 className="text-muted-foreground text-sm font-medium mb-1">Total Users</h3>
                    <p className="text-4xl font-semibold text-foreground">{userCount}</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                    <h3 className="text-muted-foreground text-sm font-medium mb-1">System Status</h3>
                    <p className="text-4xl font-semibold text-emerald-500">Healthy</p>
                </div>
            </div>

        </div>
    );
}

import { setRequestLocale } from 'next-intl/server';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';

export default async function StoresPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    setRequestLocale(locale);

    // Fetch all stores
    const stores = await prisma.store.findMany({
        orderBy: { createdAt: 'desc' }
    });

    return (
        <div className="p-8">
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-foreground tracking-tight">Stores</h1>
                    <p className="text-muted-foreground mt-2">Manage all the e-commerce tenants on your platform.</p>
                </div>
                <Link
                    href={`/${locale}/platform-admin/stores/new`}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2 px-4 rounded-md shadow-sm transition-colors cursor-pointer"
                >
                    + Create New Store
                </Link>
            </header>

            <div className="bg-card border border-border rounded-xl overflow-hidden">
                <table className="min-w-full divide-y divide-border">
                    <thead className="bg-muted/50">
                        <tr>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Store Name
                            </th>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Domain
                            </th>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Subdomain
                            </th>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Created At
                            </th>
                            <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {stores.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                                    No stores have been created yet.
                                </td>
                            </tr>
                        ) : (
                            stores.map((store) => (
                                <tr key={store.id} className="hover:bg-muted/50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-foreground">{store.name}</div>
                                        <div className="text-xs text-muted-foreground">{store.id}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="text-sm text-muted-foreground">
                                            {store.domain || <span className="text-muted-foreground/50 italic">None</span>}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="text-sm text-muted-foreground">
                                            {store.subdomain ? `${store.subdomain}.vshop.com` : <span className="text-muted-foreground/50 italic">None</span>}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                                        {new Date(store.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <Link href={`/${locale}/admin/${store.id}`} className="text-emerald-500 hover:text-emerald-400 mr-4">
                                            Dashboard
                                        </Link>
                                        <Link href={`/${locale}/platform-admin/stores/${store.id}`} className="text-blue-500 hover:text-blue-400 mr-4">
                                            Edit
                                        </Link>
                                        <a href={`http://${store.domain || `${store.subdomain}.localhost:3000`}/${locale}`} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground">
                                            Visit
                                        </a>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

        </div>
    );
}

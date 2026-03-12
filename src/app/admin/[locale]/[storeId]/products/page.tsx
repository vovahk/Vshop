import { setRequestLocale } from 'next-intl/server';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { ProductRowActions } from './ProductRowActions';

export default async function StoreProductsPage({ params }: { params: Promise<{ locale: string; storeId: string }> }) {
    const { locale, storeId } = await params;
    setRequestLocale(locale);

    // Scoped Data Request explicitly bound to `storeId`
    const products = await prisma.product.findMany({
        where: { storeId },
        include: {
            category: {
                include: {
                    translations: {
                        where: { locale }
                    }
                }
            },
            brand: true,
            translations: {
                where: { locale }
            },
            variants: {
                take: 1
            },
            images: {
                take: 1,
                orderBy: { position: 'asc' }
            }
        },
        orderBy: { createdAt: 'desc' }
    });

    return (
        <div className="p-8">
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-foreground tracking-tight">Products</h1>
                    <p className="text-muted-foreground mt-2">Manage your catalog, pricing, and inventory.</p>
                </div>
                <Link
                    href={`/${locale}/admin/${storeId}/products/new`}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2 px-4 rounded-md shadow-sm transition-colors cursor-pointer inline-block"
                >
                    + Add Product
                </Link>
            </header>

            <div className="bg-card border border-border rounded-xl overflow-hidden">
                <table className="min-w-full divide-y divide-border">
                    <thead className="bg-muted/50">
                        <tr>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Image
                            </th>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Item
                            </th>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Price
                            </th>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Category / Brand
                            </th>
                            <th scope="col" className="px-6 py-4 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Status
                            </th>
                            <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {products.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                                    No products found in your catalog.
                                </td>
                            </tr>
                        ) : (
                            products.map((product) => (
                                <tr key={product.id} className="hover:bg-muted/50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="h-10 w-10 flex-shrink-0 rounded-md bg-muted border border-border overflow-hidden flex items-center justify-center">
                                            {product.images[0] ? (
                                                <img
                                                    src={product.images[0].url}
                                                    alt={product.slug}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <span className="text-xs text-muted-foreground">No img</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-foreground">
                                            {product.translations[0]?.name || product.slug}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="text-sm text-muted-foreground">
                                            {product.variants[0] ? `$${product.variants[0].price.toString()}` : 'N/A'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="text-sm text-muted-foreground">
                                            {product.category?.translations?.[0]?.name || product.category?.slug || 'Uncategorized'} <span className="text-muted-foreground/50 mx-1">/</span> {product.brand?.name || 'No Brand'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${product.status === 'ACTIVE'
                                                ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                                                : product.status === 'ARCHIVED'
                                                    ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                                                    : 'bg-muted text-muted-foreground'
                                            }`}>
                                            {product.status === 'ACTIVE' ? 'Active' : product.status === 'ARCHIVED' ? 'Archived' : 'Draft'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                        <ProductRowActions
                                            locale={locale}
                                            storeId={storeId}
                                            productId={product.id}
                                            currentStatus={product.status}
                                        />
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

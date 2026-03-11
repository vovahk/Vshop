import { setRequestLocale } from 'next-intl/server';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Edit, Trash2, Plus } from 'lucide-react';

export default async function StoreCategoriesPage({ params }: { params: Promise<{ locale: string; storeId: string }> }) {
    const { locale, storeId } = await params;
    setRequestLocale(locale);

    const categories = await prisma.category.findMany({
        where: { storeId },
        include: {
            translations: {
                where: { locale }
            },
            parent: {
                include: {
                    translations: {
                        where: { locale }
                    }
                }
            },
            _count: {
                select: { products: true, children: true }
            }
        },
        orderBy: { createdAt: 'desc' }
    });

    return (
        <div className="p-8">
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-foreground tracking-tight">Categories</h1>
                    <p className="text-muted-foreground mt-2">Manage your product categories and sub-categories.</p>
                </div>
                <Link
                    href={`/${locale}/admin/${storeId}/categories/new`}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2 px-4 rounded-md shadow-sm transition-colors cursor-pointer inline-flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" />
                    Add Category
                </Link>
            </header>

            <div className="bg-card border border-border rounded-xl overflow-hidden">
                <table className="min-w-full divide-y divide-border">
                    <thead className="bg-muted/50">
                        <tr>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Name
                            </th>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Parent Category
                            </th>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Products
                            </th>
                            <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Sub-categories
                            </th>
                            <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {categories.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                                    No categories found.
                                </td>
                            </tr>
                        ) : (
                            categories.map((category) => (
                                <tr key={category.id} className="hover:bg-muted/50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-foreground">
                                            {category.translations[0]?.name || category.slug}
                                        </div>
                                        <div className="text-xs text-muted-foreground mt-1">/{category.slug}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {category.parent ? (
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-muted text-xs font-medium text-muted-foreground border border-border">
                                                {category.parent.translations[0]?.name || category.parent.slug}
                                            </span>
                                        ) : (
                                            <span className="text-sm text-muted-foreground italic">None (Top Level)</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                            <div className="h-6 px-2.5 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
                                                <span className="text-xs font-medium text-primary">
                                                    {category._count.products}
                                                </span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                            <div className="h-6 px-2.5 rounded-full bg-muted border border-border flex items-center justify-center">
                                                <span className="text-xs font-medium text-muted-foreground">
                                                    {category._count.children}
                                                </span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            {!category.parentId && (
                                                <Link
                                                    href={`/${locale}/admin/${storeId}/categories/new?type=sub&parentId=${category.id}`}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary/10 hover:bg-primary/20 text-xs font-medium text-primary transition-colors"
                                                >
                                                    <Plus className="w-3.5 h-3.5" />
                                                    Add Subcategory
                                                </Link>
                                            )}
                                        </div>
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

import { setRequestLocale } from 'next-intl/server';
import { resolveStore } from '@/lib/resolveStore';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import Link from 'next/link';

export default async function ProductDetailPage({
    params
}: {
    params: Promise<{ domain: string; locale: string; productId: string }>
}) {
    const { locale, domain, productId } = await params;
    setRequestLocale(locale);

    // 1. Resolve Tenant Identity
    const store = await resolveStore(domain);
    if (!store) {
        // Layout handles the 404 UI for missing stores fallback
        return null;
    }

    // 2. Fetch the specific product, ensuring it actually belongs to THIS store!
    const product = await prisma.product.findFirst({
        where: {
            id: productId,
            storeId: store.id
        }
    });

    // 3. If product doesn't exist OR belongs to a different store, 404 it.
    if (!product) {
        notFound();
    }

    return (
        <main className="min-h-screen bg-background text-foreground p-8">
            <div className="max-w-6xl mx-auto">
                {/* Breadcrumbs */}
                <nav className="mb-8 text-sm text-muted-foreground">
                    <Link href={`/${locale}`} className="hover:text-foreground transition-colors">Home</Link>
                    <span className="mx-2">/</span>
                    <span className="text-foreground">{product.name}</span>
                </nav>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    {/* Left: Product Image Area */}
                    <div className="aspect-square bg-card border border-border rounded-3xl flex items-center justify-center overflow-hidden relative group">
                        <div className="absolute inset-0 bg-gradient-to-tr from-card/50 to-transparent z-10"></div>
                        <span className="text-muted-foreground/50 font-medium z-20">Product Image Placeholder</span>
                    </div>

                    {/* Right: Product Info & Actions */}
                    <div className="flex flex-col justify-center">
                        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground mb-4">
                            {product.name}
                        </h1>

                        <div className="text-3xl font-bold text-primary mb-6">
                            ${product.price.toString()}
                        </div>

                        <div className="prose prose-neutral max-w-none mb-8">
                            <p className="text-lg text-muted-foreground leading-relaxed">
                                {product.description || "No description provided for this item."}
                            </p>
                        </div>

                        <div className="space-y-4 pt-6 border-t border-border">
                            {/* Quantity (Mock UI for now) */}
                            <div className="flex items-center gap-4 mb-6">
                                <span className="text-sm font-medium text-muted-foreground">Quantity</span>
                                <div className="flex items-center border border-border rounded-full bg-card">
                                    <button className="px-4 py-2 text-muted-foreground hover:text-foreground transition-colors">-</button>
                                    <span className="px-4 py-2 font-medium text-foreground">1</span>
                                    <button className="px-4 py-2 text-muted-foreground hover:text-foreground transition-colors">+</button>
                                </div>
                            </div>

                            <button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-4 px-8 rounded-full shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98]">
                                Add to Cart
                            </button>
                            <p className="text-center text-xs text-muted-foreground mt-4">
                                Secure checkout hosted by VShop
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}

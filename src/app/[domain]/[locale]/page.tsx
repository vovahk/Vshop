import { getTranslations, setRequestLocale } from 'next-intl/server';
import { resolveStore } from '@/lib/resolveStore';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';

export default async function HomePage({ params }: { params: Promise<{ domain: string; locale: string }> }) {
  const { locale, domain } = await params;
  setRequestLocale(locale);

  // 1. Resolve Tenant Identity
  const store = await resolveStore(domain);
  if (!store) return null; // Fallback, though layout catches it first

  // 2. Fetch scoped data for this specific Storefront
  const products = await prisma.product.findMany({
    where: { storeId: store.id },
    take: 20,
    orderBy: { createdAt: 'desc' }
  });

  const t = await getTranslations('Index');

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Dynamic Store Header */}
      <header className="border-b border-border bg-card/50 py-16 px-8 text-center relative z-10">
        <h1 className="text-5xl font-extrabold tracking-tight mb-4 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
          {store.name}
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Welcome to our official storefront. Browse our latest products below.
        </p>
      </header>

      {/* Store Products */}
      <section className="max-w-7xl mx-auto p-8 py-16 relative z-10">
        <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
          <span className="w-2 h-8 bg-primary rounded-full inline-block"></span>
          Featured Products
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.length === 0 ? (
            <p className="col-span-full text-center text-muted-foreground py-12">
              No products available in this store yet.
            </p>
          ) : (
            products.map((product) => (
              <Link
                href={`/${locale}/products/${product.id}`}
                prefetch={false}
                key={product.id}
                className="group bg-card border border-border rounded-2xl overflow-hidden hover:border-border/80 transition-all flex flex-col relative z-20 shadow-sm"
              >
                {/* Placeholder Image */}
                <div className="h-48 bg-muted w-full relative group-hover:bg-muted/80 transition-colors flex items-center justify-center">
                  <span className="text-muted-foreground/50 text-sm">Image Placeholder</span>
                </div>

                <div className="p-5 flex-1 flex flex-col pointer-events-none">
                  <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                    {product.description}
                  </p>

                  <div className="mt-auto pt-4 flex items-center justify-between pointer-events-auto">
                    <span className="text-lg font-bold text-foreground">
                      ${product.price.toString()}
                    </span>
                    <span className="text-xs bg-muted text-muted-foreground px-3 py-1 rounded-full cursor-pointer">
                      View
                    </span>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </section>
    </main>
  );
}

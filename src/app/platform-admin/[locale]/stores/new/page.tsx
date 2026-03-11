import { setRequestLocale } from 'next-intl/server';
import { createStore } from './actions';
import Link from 'next/link';

export default async function NewStorePage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    setRequestLocale(locale);

    return (
        <div className="p-8 max-w-2xl">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-foreground tracking-tight">Create New Store</h1>
                <p className="text-muted-foreground mt-2">Provision a new tenant environment and database partition.</p>
            </header>

            <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                <form action={createStore} className="space-y-6">
                    <input type="hidden" name="locale" value={locale} />

                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-foreground mb-2">Store Name *</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            required
                            className="w-full bg-background border border-border rounded-md px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                            placeholder="e.g. My Awesome Shop"
                        />
                        <p className="text-xs text-muted-foreground mt-1">The display name of the business.</p>
                    </div>

                    <div>
                        <label htmlFor="subdomain" className="block text-sm font-medium text-foreground mb-2">Subdomain</label>
                        <div className="flex rounded-md shadow-sm">
                            <input
                                type="text"
                                id="subdomain"
                                name="subdomain"
                                className="flex-1 min-w-0 block w-full bg-background border border-border rounded-none rounded-l-md px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                placeholder="shop1"
                            />
                            <span className="inline-flex items-center px-4 rounded-r-md border border-l-0 border-border bg-muted text-muted-foreground text-sm">
                                .vshop.com
                            </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Leave blank if using a custom domain exclusively.</p>
                    </div>

                    <div>
                        <label htmlFor="domain" className="block text-sm font-medium text-foreground mb-2">Custom Domain</label>
                        <input
                            type="text"
                            id="domain"
                            name="domain"
                            className="w-full bg-background border border-border rounded-md px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                            placeholder="e.g. www.myawesomeshop.com"
                        />
                        <p className="text-xs text-muted-foreground mt-1">Requires DNS configuration. Keep blank if unsure.</p>
                    </div>

                    <div className="pt-4 flex items-center gap-4">
                        <button
                            type="submit"
                            className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2 px-6 rounded-md shadow-sm transition-colors cursor-pointer"
                        >
                            Provision Store
                        </button>
                        <Link href={`/${locale}/platform-admin/stores`} className="text-muted-foreground hover:text-foreground transition-colors">
                            Cancel
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}

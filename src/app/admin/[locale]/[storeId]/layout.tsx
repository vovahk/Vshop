import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { AuthProvider } from '@/components/AuthProvider';
import { ThemeProvider } from '@/components/ThemeProvider';
import { ThemeToggle } from '@/components/ThemeToggle';
import '@/app/globals.css';
import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';

export default async function StoreAdminLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ locale: string; storeId: string }>;
}) {
    const { locale, storeId } = await params;
    setRequestLocale(locale);
    const messages = await getMessages();

    // Protect route
    const session = await getServerSession(authOptions);
    if (!session?.user) {
        redirect(`/${locale}/login`);
    }

    // Role-based Access Control for this specific Store
    const isSuperAdmin = session.user.globalRole === 'SUPERADMIN';
    const specificRole = session.user.storeRoles?.find((r: any) => r.storeId === storeId);

    // Determine if user has any access to this dashboard
    const hasAccess = isSuperAdmin || !!specificRole;

    if (!hasAccess) {
        return (
            <html lang={locale} suppressHydrationWarning>
                <body className="bg-background text-foreground p-8 flex items-center justify-center min-h-screen">
                    <div className="text-center rounded-xl bg-card border border-border p-8 max-w-md">
                        <h1 className="text-xl font-bold text-destructive mb-2">Access Denied</h1>
                        <p className="text-muted-foreground">You do not have permission to view or manage the data for this store. Please contact a platform administrator.</p>
                    </div>
                </body>
            </html>
        );
    }

    // Ensure the store exists before loading the dashboard
    const store = await prisma.store.findUnique({
        where: { id: storeId },
        select: { id: true, name: true, subdomain: true, domain: true }
    });

    if (!store) {
        return (
            <html lang={locale} suppressHydrationWarning>
                <body className="bg-background text-foreground justify-center flex items-center min-h-screen">
                    <h1 className="text-xl text-muted-foreground border border-border p-6 rounded-lg">Error 404: Store environment could not be found.</h1>
                </body>
            </html>
        );
    }

    const roleName = isSuperAdmin ? 'Super Admin Override' : specificRole?.role?.replace('_', ' ');

    return (
        <html lang={locale} suppressHydrationWarning>
            <body className="bg-background text-foreground">
                <AuthProvider>
                    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
                        <NextIntlClientProvider messages={messages}>

                            <div className="flex h-screen overflow-hidden">
                                {/* Store Context Sidebar */}
                                <aside className="w-64 bg-card border-r border-border hidden md:flex flex-col">
                                    <div className="p-5 border-b border-border bg-muted/20">
                                        <h2 className="text-lg font-bold tracking-tight text-foreground truncate" title={store.name}>{store.name}</h2>
                                        <div className="flex items-center gap-2 mt-2">
                                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                            <span className="text-xs text-muted-foreground">{roleName}</span>
                                        </div>
                                        <div className="mt-3 flex flex-wrap gap-2 text-xs">
                                            {store.domain && <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">{store.domain}</span>}
                                        </div>
                                    </div>

                                    <nav className="flex-1 overflow-y-auto py-4">
                                        <div className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Management</div>
                                        <ul className="space-y-1 px-3">
                                            <li>
                                                <Link href={`/${locale}/admin/${storeId}`} className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-foreground hover:bg-muted transition-colors">
                                                    Dashboard
                                                </Link>
                                            </li>
                                            <li>
                                                <Link href={`/${locale}/admin/${storeId}/products`} className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                                                    Products (Catalog)
                                                </Link>
                                            </li>
                                            <li>
                                                <Link href={`/${locale}/admin/${storeId}/categories`} className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                                                    Categories
                                                </Link>
                                            </li>
                                            <li>
                                                <Link href={`/${locale}/admin/${storeId}/orders`} className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                                                    Orders
                                                </Link>
                                            </li>
                                        </ul>
                                    </nav>
                                    <div className="p-4 border-t border-border">
                                        <ThemeToggle />
                                    </div>
                                </aside>

                                {/* Main Content Area */}
                                <main className="flex-1 overflow-y-auto bg-background">
                                    {children}
                                </main>
                            </div>

                        </NextIntlClientProvider>
                    </ThemeProvider>
                </AuthProvider>
            </body>
        </html>
    );
}

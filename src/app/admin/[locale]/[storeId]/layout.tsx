import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale, getTranslations } from 'next-intl/server';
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
    const t = await getTranslations('Nav');

    // Protect route
    const session = await getServerSession(authOptions);
    if (!session?.user) {
        redirect(`/ ${locale}/login`);
    }

    // Role-based Access Control for this specific Store
    const isSuperAdmin = session.user.globalRole === 'SUPERADMIN';
    const specificRole = session.user.storeRoles?.find((r: any) => r.storeId === storeId);

    // Determine if user has any access to this dashboard
    const hasAccess = isSuperAdmin || !!specificRole;

    if (!hasAccess) {
        return (
            <html lang={locale} suppressHydrationWarning>
                <body className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-8 flex items-center justify-center min-h-screen">
                    <div className="text-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/60 p-8 max-w-md shadow-lg">
                        <h1 className="text-xl font-bold text-destructive mb-2">Access Denied</h1>
                        <p className="text-slate-500 dark:text-slate-400">You do not have permission to view or manage the data for this store. Please contact a platform administrator.</p>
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
                <body className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 justify-center flex items-center min-h-screen">
                    <h1 className="text-xl text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800/60 p-6 rounded-lg bg-white dark:bg-slate-900 shadow-sm">Error 404: Store environment could not be found.</h1>
                </body>
            </html>
        );
    }

    const roleName = isSuperAdmin ? 'Super Admin Override' : specificRole?.role?.replace('_', ' ');

    return (
        <html lang={locale} suppressHydrationWarning className="h-full">
            <body className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 h-full overflow-hidden">
                <AuthProvider>
                    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
                        <NextIntlClientProvider messages={messages}>

                            <div className="flex h-screen w-screen overflow-hidden">
                                {/* Store Context Sidebar */}
                                <aside className="w-64 bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800/60 hidden md:flex flex-col h-full shrink-0">
                                    <div className="h-[73px] px-5 flex flex-col justify-center shrink-0">
                                        <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 truncate" title={store.name}>{store.name}</h2>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                            <span className="text-xs text-slate-500 dark:text-slate-400">{roleName}</span>
                                        </div>
                                    </div>
                                    <div className="px-5 py-3 shrink-0">
                                        <div className="flex flex-wrap gap-2 text-xs">
                                            {store.domain && <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">{store.domain}</span>}
                                        </div>
                                    </div>

                                    <nav className="flex-1 overflow-y-auto py-4">
                                        <div className="px-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Management</div>
                                        <ul className="space-y-1 px-3">
                                            <li>
                                                <Link href={`/${locale}/admin/${storeId}`} className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                                    {t('dashboard')}
                                                </Link>
                                            </li>
                                            <li>
                                                <Link href={`/${locale}/admin/${storeId}/products`} className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
                                                    {t('products')}
                                                </Link>
                                            </li>
                                            <li>
                                                <Link href={`/${locale}/admin/${storeId}/categories`} className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
                                                    {t('categories')}
                                                </Link>
                                            </li>
                                            <li>
                                                <Link href={`/${locale}/admin/${storeId}/orders`} className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
                                                    {t('orders')}
                                                </Link>
                                            </li>
                                        </ul>
                                    </nav>
                                    <div className="h-14 px-4 flex items-center shrink-0">
                                        <ThemeToggle />
                                    </div>
                                </aside>

                                {/* Main Content Area */}
                                <main className="flex-1 h-screen overflow-y-auto bg-slate-50 dark:bg-slate-950 relative">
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

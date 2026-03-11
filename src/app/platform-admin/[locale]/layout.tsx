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

export default async function PlatformAdminLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    setRequestLocale(locale);
    const messages = await getMessages();

    // Protect route
    const session = await getServerSession(authOptions);
    if (!session || session.user.globalRole !== 'SUPERADMIN') {
        redirect(`/${locale}/login`);
    }

    return (
        <html lang={locale} suppressHydrationWarning>
            <body className="bg-background text-foreground">
                <AuthProvider>
                    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
                        <NextIntlClientProvider messages={messages}>

                            <div className="flex h-screen overflow-hidden">
                                {/* Sidebar */}
                                <aside className="w-64 bg-card border-r border-border hidden md:flex flex-col">
                                    <div className="p-6 border-b border-border">
                                        <h2 className="text-xl font-bold tracking-tight text-foreground">VShop Platform</h2>
                                        <p className="text-xs text-muted-foreground mt-1">Superadmin Dashboard</p>
                                    </div>

                                    <nav className="flex-1 overflow-y-auto py-4">
                                        <ul className="space-y-1 px-3">
                                            <li>
                                                <Link href={`/${locale}/platform-admin`} className="flex items-center px-3 py-2 text-sm font-medium rounded-md bg-muted text-foreground">
                                                    Overview
                                                </Link>
                                            </li>
                                            <li>
                                                <Link href={`/${locale}/platform-admin/stores`} className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                                                    Stores (Tenants)
                                                </Link>
                                            </li>
                                            <li>
                                                <Link href={`/${locale}/platform-admin/users`} className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                                                    Global Users
                                                </Link>
                                            </li>
                                        </ul>
                                    </nav>

                                    <div className="p-4 border-t border-border flex items-center justify-between">
                                        <div className="flex items-center">
                                            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-sm font-bold text-primary-foreground">
                                                {session.user.name?.charAt(0) || 'A'}
                                            </div>
                                            <div className="ml-3">
                                                <p className="text-sm font-medium text-foreground">{session.user.name}</p>
                                                <p className="text-xs text-muted-foreground">Super Admin</p>
                                            </div>
                                        </div>
                                        <ThemeToggle />
                                    </div>
                                </aside>

                                {/* Main Content */}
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

import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { AuthProvider } from '@/components/AuthProvider';
import { ThemeProvider } from '@/components/ThemeProvider';
import { ThemeToggle } from '@/components/ThemeToggle';
import { resolveStore } from '@/lib/resolveStore';
import Link from 'next/link';
import '../../globals.css';

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ domain: string; locale: string }>;
}) {
  const { locale, domain } = await params;
  setRequestLocale(locale);

  const messages = await getMessages();

  // Protect store-wide layout
  const store = await resolveStore(domain);
  if (!store) {
    return (
      <html lang={locale} suppressHydrationWarning>
        <body className="bg-background text-foreground antialiased min-h-screen flex items-center justify-center flex-col">
          <h1 className="text-4xl font-bold mb-4">Store Not Found</h1>
          <p className="text-muted-foreground">The domain "{decodeURIComponent(domain)}" is not claimed by any VShop tenant.</p>
        </body>
      </html>
    );
  }
  return (
    <html lang={locale} suppressHydrationWarning>
      <body className="bg-background text-foreground antialiased min-h-screen flex flex-col">
        <AuthProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            <NextIntlClientProvider messages={messages}>
              {/* Storefront Global Navbar */}
              <nav className="sticky top-0 z-50 w-full backdrop-blur-md bg-background/80 border-b border-border">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="flex items-center justify-between h-16">
                    <div className="flex-shrink-0">
                      <Link href={`/${locale}`} className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
                        {store.name}
                      </Link>
                    </div>
                    <div className="md:block">
                      <div className="ml-10 flex items-baseline space-x-4">
                        <Link
                          href={`/${locale}`}
                          className="text-muted-foreground hover:text-foreground px-3 py-2 rounded-md text-sm font-medium transition-colors"
                        >
                          Home
                        </Link>
                        <Link
                          href={`/${locale}/cart`}
                          className="bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2"
                        >
                          <span>Cart</span>
                          <span className="bg-primary text-primary-foreground text-xs font-bold px-2 py-0.5 rounded-full">0</span>
                        </Link>
                        <ThemeToggle />
                      </div>
                    </div>
                  </div>
                </div>
              </nav>

              <div className="flex-1">
                {children}
              </div>

              {/* Storefront Footer */}
              <footer className="w-full bg-card border-t border-border py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
                  &copy; {new Date().getFullYear()} {store.name}. Powered by VShop Platform.
                </div>
              </footer>
            </NextIntlClientProvider>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

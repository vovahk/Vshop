import createMiddleware from 'next-intl/middleware';

export default createMiddleware({
    locales: ['en', 'ru', 'hy'],
    defaultLocale: 'en',
});

export const config = {
    matcher: ['/', '/(en|ru|hy)/:path*'],
};

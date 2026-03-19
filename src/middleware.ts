import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';

const intlMiddleware = createMiddleware({
    locales: ['en', 'ru', 'hy'],
    defaultLocale: 'en'
});

export default function middleware(req: NextRequest) {
    const url = req.nextUrl.clone();
    const hostname = req.headers.get('host') || 'localhost:3000';
    const domain = hostname.split(':')[0]; // handle port for localhost

    // Let next-intl handle locale mapping and detection
    const response = intlMiddleware(req);

    // If next-intl issues a redirect (e.g., / -> /en), let it happen normally
    if (response.status >= 300 && response.status < 400) {
        return response;
    }

    // Determine the internal path after next-intl has processed it
    const rewriteUrl = response.headers.get('x-middleware-rewrite');
    const processedPath = rewriteUrl ? new URL(rewriteUrl).pathname : url.pathname;

    // Check if it's hitting our platform admin routes
    const platformAdminMatch = processedPath.match(/^\/(en|ru|hy)\/platform-admin(.*)/);
    if (platformAdminMatch) {
        const targetPath = `/platform-admin/${platformAdminMatch[1]}${platformAdminMatch[2]}`;

        if (rewriteUrl) {
            const parsed = new URL(rewriteUrl);
            parsed.pathname = targetPath;
            response.headers.set('x-middleware-rewrite', parsed.toString());
            return response;
        } else {
            url.pathname = targetPath;
            const res = NextResponse.rewrite(url);
            response.headers.forEach((v, k) => res.headers.set(k, v));
            return res;
        }
    }

    // Check if it's hitting a store admin route
    const storeAdminMatch = processedPath.match(/^\/(en|ru|hy)\/admin(.*)/);
    if (storeAdminMatch) {
        // Similar handling for when we build store admin
        const targetPath = `/admin/${storeAdminMatch[1]}${storeAdminMatch[2]}`;
        if (rewriteUrl) {
            const parsed = new URL(rewriteUrl);
            parsed.pathname = targetPath;
            response.headers.set('x-middleware-rewrite', parsed.toString());
            return response;
        } else {
            url.pathname = targetPath;
            const res = NextResponse.rewrite(url);
            response.headers.forEach((v, k) => res.headers.set(k, v));
            return res;
        }
    }

    // Otherwise, it's a STOREFRONT route, so we prepend the domain to trick Next.js into the [domain] folder
    if (rewriteUrl) {
        const parsed = new URL(rewriteUrl);
        parsed.pathname = `/${domain}${parsed.pathname}`;
        response.headers.set('x-middleware-rewrite', parsed.toString());
        return response;
    } else {
        url.pathname = `/${domain}${url.pathname}`;
        const rewriteResponse = NextResponse.rewrite(url);
        response.headers.forEach((value, key) => {
            rewriteResponse.headers.set(key, value);
        });
        return rewriteResponse;
    }
}

export const config = {
    matcher: ['/((?!api|_next|.*\\..*).*)']
};

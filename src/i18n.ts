import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';

const locales = ['en', 'ru', 'hy'];

export default getRequestConfig(async ({ locale }) => {
    const currentLocale = locale || 'en';
    console.log('REQUEST LOCAL: ', currentLocale);
    if (!locales.includes(currentLocale as any)) notFound();

    return {
        locale: currentLocale,
        messages: (await import(`../messages/${currentLocale}.json`)).default,
    };
});

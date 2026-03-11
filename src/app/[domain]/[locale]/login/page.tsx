'use client';

import { signIn } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const t = useTranslations('Index');
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await signIn('credentials', {
                email: 'admin@example.com',
                password: 'admin',
                redirect: false
            });

            if (res?.ok) {
                // Force a hard refresh to the platform admin for testing
                window.location.href = '/en/platform-admin';
            } else {
                alert(`Login failed: ${res?.error || 'Unknown error'}`);
                console.error('NextAuth signIn error:', res);
            }
        } catch (err: any) {
            alert(`Exception during login: ${err.message}`);
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen flex-col items-center justify-center p-24 bg-background">
            <div className="w-full max-w-sm p-8 bg-card border border-border rounded-xl shadow-lg">
                <h1 className="text-2xl font-bold mb-6 text-foreground text-center">Admin Login</h1>
                <p className="text-sm text-muted-foreground mb-8 text-center">
                    Sign in with the mock SuperAdmin credentials.
                </p>

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-foreground mb-1">Email</label>
                        <input
                            type="text"
                            readOnly
                            value="admin@example.com"
                            className="w-full bg-background border border-border rounded-md px-4 py-2 text-muted-foreground"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-foreground mb-1">Password</label>
                        <input
                            type="password"
                            readOnly
                            value="admin"
                            className="w-full bg-background border border-border rounded-md px-4 py-2 text-muted-foreground"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2 px-4 rounded-md transition-colors mt-6"
                    >
                        {loading ? 'Signing in...' : 'Sign In as SuperAdmin'}
                    </button>
                </form>
            </div>
        </div>
    );
}

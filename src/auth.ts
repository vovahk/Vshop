import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            name: 'Credentials',
            credentials: {
                email: { label: 'Email', type: 'email' },
                password: { label: 'Password', type: 'password' },
            },
            async authorize(credentials) {
                // Mock implementation for Sprint 1. We will link this to Prisma later.
                if (credentials?.email === 'admin@example.com' && credentials?.password === 'admin') {
                    return {
                        id: '1',
                        name: 'Super Admin',
                        email: 'admin@example.com',
                        globalRole: 'SUPERADMIN',
                        storeRoles: [
                            { storeId: 'store-1', role: 'STORE_OWNER' }
                        ]
                    };
                }
                return null;
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
                token.globalRole = user.globalRole;
                token.storeRoles = user.storeRoles;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string;
                session.user.globalRole = token.globalRole as string | null;
                session.user.storeRoles = token.storeRoles as any;
            }
            return session;
        },
    },
    pages: {
        signIn: '/login',
    },
};

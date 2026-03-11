import { DefaultSession, DefaultUser } from 'next-auth';

// Define how the tenant roles are structured
export interface StoreRole {
    storeId: string;
    role: string;
}

declare module 'next-auth' {
    interface Session {
        user: {
            id: string;
            // Global role (e.g. SUPERADMIN or null)
            globalRole?: string | null;
            // Scoped roles for each store they belong to
            storeRoles?: StoreRole[];
        } & DefaultSession['user'];
    }

    interface User extends DefaultUser {
        id: string;
        globalRole?: string | null;
        storeRoles?: StoreRole[];
    }
}

declare module 'next-auth/jwt' {
    interface JWT {
        id: string;
        globalRole?: string | null;
        storeRoles?: StoreRole[];
    }
}


import type { DefaultSession } from "next-auth";

declare module "next-auth" {
    interface User {
        role: string;
        isActive: boolean;
        laravelAccessToken: string;
    }

    interface Session {
        user: {
            id: string;
            role: string;
            isActive: boolean;
        } & DefaultSession["user"];
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        id: string;
        role: string;
        isActive: boolean;
        laravelAccessToken: string;
    }
}
